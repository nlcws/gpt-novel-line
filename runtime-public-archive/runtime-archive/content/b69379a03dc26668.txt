"""Offline TALES import packager; no network, no external changes."""
import argparse
import calendar
import datetime as dt
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import sys
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
FIELDS = ("タイトル","クリエイター名","ジャンル","キャッチコピー","作品紹介",
          "連載状態","テーマカラー","タグ設定","セルフレイティング","詳細設定",
          "最終更新日時","公開日時")
RX = re.compile(r"(?:TMP_)?SS2_(\d{8})_EP(\d{3})_DRAFT1\.txt\Z")
SAFE_FOLDER = re.compile(r"[A-Za-z0-9_-]{1,80}\Z")

class Stop(Exception):
    pass

def sha(b):
    return hashlib.sha256(b).hexdigest()

def text(b):
    if b.startswith(b"\xef\xbb\xbf"):
        raise Stop("UTF-8 BOM is not supported; provide an explicit BOM-free text source")
    s = b.decode("utf-8", errors="strict").replace("\r\n","\n")
    if "\r" in s or "\x00" in s:
        raise Stop("invalid text control/newline")
    return s

def safe_path(s):
    if not isinstance(s,str) or not s or "\\" in s or ":" in s:
        raise Stop(f"invalid relative path: {s!r}")
    p = PurePosixPath(s)
    if p.is_absolute() or any(x in ("",".","..") for x in s.split("/")):
        raise Stop(f"invalid relative path: {s!r}")
    return s

def load_input(path):
    if path.is_dir():
        result = {}
        for f in sorted(path.rglob("*")):
            if f.is_symlink():
                raise Stop(f"symlink in input: {f}")
            if f.is_file():
                result[f.relative_to(path).as_posix()] = f.read_bytes()
        return result
    if path.is_file() and zipfile.is_zipfile(path):
        with zipfile.ZipFile(path) as z:
            files = {}
            for i in z.infolist():
                if i.is_dir():
                    continue
                n = safe_path(i.filename)
                if n in files:
                    raise Stop(f"duplicate ZIP member: {n}")
                files[n] = z.read(i)
            return files
    raise Stop(f"input must be a directory or ZIP: {path}")

def one_line(s, label):
    if not isinstance(s,str) or not s or s != s.strip() or any(c in s for c in "\n\r\x00"):
        raise Stop(f"invalid {label}: {s!r}")
    return s

def split_source(raw):
    s = text(raw)
    title, sep, body = s.partition("\n\n")
    if not sep:
        raise Stop("expected title line, blank line, then body")
    one_line(title,"source title")
    # Exactly the envelope's ending LF convention, not prose editing.
    core = body.rstrip("\n")
    if not core.strip():
        raise Stop("empty episode body")
    return title, core

def char_count(core):
    return len(core.replace("\n",""))

def prefix_from_work(work):
    if not isinstance(work,dict) or set(work) != set(FIELDS):
        raise Stop("work metadata fields missing or extra")
    out = ""
    for k in FIELDS:
        v = work[k]
        if not isinstance(v,str) or "\r" in v or "\x00" in v or re.search(r"(?m)^# ",v):
            raise Stop(f"invalid metadata field {k}")
        if k in ("タイトル","クリエイター名","ジャンル","連載状態","テーマカラー") and not v.strip():
            raise Stop(f"missing metadata field {k}")
        if k in ("最終更新日時","公開日時") and v:
            raise Stop(f"{k} must be empty for import candidate")
        out += f"# {k}\n{v}\n\n"
    return out

def validate_prefix(s):
    if not s.endswith("\n\n") or "\r" in s:
        raise Stop("about prefix format invalid")
    if re.findall(r"(?m)^# (.*)$",s) != list(FIELDS):
        raise Stop("about prefix fields/order mismatch")
    work = {}
    for i,k in enumerate(FIELDS):
        start = s.index(f"# {k}\n") + len(f"# {k}\n")
        end = s.index(f"# {FIELDS[i+1]}\n",start) if i+1<len(FIELDS) else len(s)
        chunk=s[start:end]
        if not chunk.endswith("\n\n"):
            raise Stop(f"metadata separator invalid: {k}")
        work[k]=chunk[:-2]
    if prefix_from_work(work)!=s:
        raise Stop("about prefix roundtrip mismatch")
    return s

def prepare_ss2(files, month):
    if not re.fullmatch(r"2027-(0[1-9]|1[0-2])",month):
        raise Stop("SS2 mode supports 2027-01 to 2027-12")
    m = int(month[-2:])
    wanted = {dt.date(2027,m,d) for d in range(1,calendar.monthrange(2027,m)[1]+1)}
    found = {}
    for path,raw in files.items():
        name = PurePosixPath(path).name
        match = RX.fullmatch(name)
        if not match:
            if ("SS2_"+month.replace("-","") in name and "DRAFT1" in name and name.lower().endswith(".txt")):
                raise Stop(f"unrecognized target draft filename: {name}")
            continue
        try:
            date=dt.datetime.strptime(match[1],"%Y%m%d").date()
        except ValueError as e:
            raise Stop(f"invalid draft date: {name}") from e
        if date not in wanted:
            continue
        ep = (date-dt.date(2027,1,1)).days+1
        if int(match[2]) != ep:
            raise Stop(f"date/EP mismatch: {name}, expected EP{ep:03}")
        if date in found:
            raise Stop(f"duplicate date: {date}")
        st, core = split_source(raw)
        found[date]=(path,raw,st,core,f"{date.isoformat()}｜EP{ep:03}｜{st}")
    missing = sorted(wanted-set(found))
    if missing:
        raise Stop("missing dates: "+", ".join(d.isoformat() for d in missing))
    prefix = validate_prefix(text((HERE/"profiles/SS2_2027_about_prefix.txt").read_bytes()))
    return f"SS2_{month.replace('-','')}",prefix,[found[d] for d in sorted(wanted)]

def prepare_manifest(files, manifest, manifest_dir):
    if not isinstance(manifest,dict):
        raise Stop("manifest must be an object")
    folder=manifest.get("folder")
    if "work" in manifest and "about_prefix_file" in manifest:
        raise Stop("choose work or about_prefix_file, not both")
    if "about_prefix_file" in manifest:
        p=safe_path(manifest["about_prefix_file"])
        actual=(manifest_dir/p).resolve()
        if not actual.is_relative_to(manifest_dir.resolve()):
            raise Stop("about prefix escapes manifest directory")
        prefix=validate_prefix(text(actual.read_bytes()))
    else:
        prefix=prefix_from_work(manifest.get("work"))
    entries=manifest.get("episodes")
    if not isinstance(entries,list) or not entries:
        raise Stop("episodes must be a nonempty ordered list")
    result=[]; seen=set()
    for item in entries:
        if not isinstance(item,dict) or set(item)!={"path","source_title","title"}:
            raise Stop("invalid episode manifest entry")
        path=safe_path(item["path"])
        if path in seen or path not in files:
            raise Stop(f"duplicate or missing source: {path}")
        if not path.lower().endswith(".txt"):
            raise Stop(f"not a TXT source: {path}")
        seen.add(path)
        raw=files[path]
        st,core=split_source(raw)
        if st!=item["source_title"]:
            raise Stop(f"source title mismatch: {path}")
        result.append((path,raw,st,core,one_line(item["title"],"output title")))
    return folder,prefix,result

def render(folder,prefix,entries):
    if not isinstance(folder,str) or not SAFE_FOLDER.fullmatch(folder):
        raise Stop("invalid output folder name")
    if not 1<=len(entries)<=9999:
        raise Stop("episode count must be 1..9999")
    validate_prefix(prefix)
    expected={}; records=[]; titles=set()
    for i,(path,raw,st,core,title) in enumerate(entries,1):
        one_line(title,"episode title")
        if title in titles:
            raise Stop(f"duplicate output title: {title}")
        titles.add(title)
        count=char_count(core)
        name=f"{folder}/{i:04}.txt"
        s=(f"# エピソードタイトル\n{title}\n\n# 公開状態\n非公開\n\n"
           f"# 公開日時\n\n\n# 文字数\n{count}文字\n\n# 本文\n{core}\n\n")
        expected[name]=s.encode("utf-8")
        records.append({"source":path,"source_sha256":sha(raw),"source_title":st,
                        "output_title":title,"member":name,"body_sha256_lf_trimmed":sha(core.encode()),
                        "characters_excluding_lf":count,"source_crlf_normalized":b"\r\n" in raw,
                        "member_sha256":sha(expected[name])})
    total=sum(x["characters_excluding_lf"] for x in records)
    toc="".join(f"  {i}. {r['output_title']}\n" for i,r in enumerate(records,1))
    about=f"{prefix}# 文字数\n{total}文字\n\n# 目次\n{toc}\n"
    expected={f"{folder}/about.txt":about.encode("utf-8"),**expected}
    return expected,records,total

def verify(zpath,expected,records,total):
    with zipfile.ZipFile(zpath) as z:
        if z.testzip() is not None or z.namelist()!=list(expected):
            raise Stop("ZIP CRC or member ordering/set mismatch")
        for n,b in expected.items():
            if z.read(n)!=b:
                raise Stop(f"ZIP member mismatch: {n}")
        for r in records:
            h,sep,body=z.read(r["member"]).decode("utf-8").partition("# 本文\n")
            core=body.rstrip("\n")
            if not sep or sha(core.encode())!=r["body_sha256_lf_trimmed"] or char_count(core)!=r["characters_excluding_lf"]:
                raise Stop(f"body verification failed: {r['member']}")
            if f"# 公開状態\n非公開\n\n# 公開日時\n\n\n# 文字数\n{r['characters_excluding_lf']}文字\n" not in h:
                raise Stop(f"metadata verification failed: {r['member']}")
        about=z.read(next(iter(expected))).decode("utf-8")
        if f"# 文字数\n{total}文字\n\n# 目次\n" not in about:
            raise Stop("total/TOC mismatch")
        toc=about.split("# 目次\n",1)[1]
        if toc!="".join(f"  {i}. {r['output_title']}\n" for i,r in enumerate(records,1))+"\n":
            raise Stop("TOC verification failed")

def build(output,folder,prefix,entries,receipt=None):
    if output.suffix.lower()!=".zip" or output.exists():
        raise Stop("output must be a new ZIP path")
    if receipt is not None and (receipt.exists() or receipt.resolve()==output.resolve()):
        raise Stop("receipt must be a separate new path")
    expected,records,total=render(folder,prefix,entries)
    output.parent.mkdir(parents=True,exist_ok=True)
    if receipt is not None:
        receipt.parent.mkdir(parents=True,exist_ok=True)
    fd,tmp=tempfile.mkstemp(prefix=".tales-",suffix=".zip",dir=output.parent)
    os.close(fd)
    installed=False; receipt_created=False
    try:
        with zipfile.ZipFile(tmp,"w",compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
            for n,data in expected.items():
                info=zipfile.ZipInfo(n,(1980,1,1,0,0,0))
                info.compress_type=zipfile.ZIP_DEFLATED
                z.writestr(info,data)
        verify(tmp,expected,records,total)
        digest=sha(Path(tmp).read_bytes())
        report={"status":"LOCAL_PACKAGE_VERIFIED_NOT_IMPORTED","output":str(output),
                "zip_sha256":digest,"zip_bytes":Path(tmp).stat().st_size,"episodes":len(records),
                "characters_excluding_lf":total,"folder":folder,"about_sha256":sha(next(iter(expected.values()))),
                "external_writes":False,"publication_performed":False,"records":records}
        # Exclusive installation; no replacement of an existing delivery.
        os.link(tmp,output); installed=True
        if receipt is not None:
            with receipt.open("x",encoding="utf-8",newline="\n") as f:
                receipt_created=True
                json.dump(report,f,ensure_ascii=False,indent=2)
                f.write("\n")
        return report
    except BaseException:
        if receipt_created: receipt.unlink()
        if installed: output.unlink()
        raise
    finally:
        Path(tmp).unlink(missing_ok=True)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    sub=p.add_subparsers(dest="mode",required=True)
    for mode in ("ss2","manifest"):
        s=sub.add_parser(mode)
        s.add_argument("--input",type=Path,required=True)
        s.add_argument("--output",type=Path,required=True)
        s.add_argument("--receipt",type=Path)
        if mode=="ss2": s.add_argument("--month",required=True)
        else: s.add_argument("--manifest",type=Path,required=True)
    a=p.parse_args()
    try:
        files=load_input(a.input)
        if a.mode=="ss2":
            folder,prefix,entries=prepare_ss2(files,a.month)
        else:
            manifest=json.loads(text(a.manifest.read_bytes()))
            folder,prefix,entries=prepare_manifest(files,manifest,a.manifest.parent)
        report=build(a.output,folder,prefix,entries,a.receipt)
        print(json.dumps(report,ensure_ascii=False,indent=2))
    except (Stop,OSError,UnicodeError,ValueError,TypeError,zipfile.BadZipFile,KeyError) as e:
        print(json.dumps({"status":"STOP","reason":str(e)},ensure_ascii=False),file=sys.stderr)
        return 2
    return 0

if __name__=="__main__":
    sys.exit(main())
