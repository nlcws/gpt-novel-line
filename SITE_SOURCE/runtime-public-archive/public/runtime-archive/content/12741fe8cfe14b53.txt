import calendar
import datetime as dt
import json
import tempfile
import unittest
from pathlib import Path
import sys
import zipfile
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import pack_tales as p

def month_files(month):
    return {f"TMP_SS2_2027{month:02}{d:02}_EP{(dt.date(2027,month,d)-dt.date(2027,1,1)).days+1:03}_DRAFT1.txt":
            f"題{d}\n\n　本文{d}。\n\n　末尾の空白　\n".encode("utf-8")
            for d in range(1,calendar.monthrange(2027,month)[1]+1)}

class TestPack(unittest.TestCase):
    def test_all_months(self):
        for m in range(1,13):
            files=month_files(m)
            folder,prefix,eps=p.prepare_ss2(files,f"2027-{m:02}")
            rendered,records,total=p.render(folder,prefix,eps)
            self.assertEqual(len(eps),calendar.monthrange(2027,m)[1])
            self.assertEqual(len(rendered),len(eps)+1)
            self.assertEqual(total,sum(r["characters_excluding_lf"] for r in records))
            self.assertEqual(records[-1]["output_title"].split("｜")[0],f"2027-{m:02}-{len(eps):02}")
            self.assertIn("末尾の空白　\n\n",list(rendered.values())[-1].decode())
    def test_missing(self):
        files=month_files(2); files.pop(next(iter(files)))
        with self.assertRaisesRegex(p.Stop,"missing dates"):
            p.prepare_ss2(files,"2027-02")
    def test_wrong_ep(self):
        files=month_files(2); name=next(iter(files))
        files[name.replace("EP032","EP033")]=files.pop(name)
        with self.assertRaisesRegex(p.Stop,"date/EP mismatch"):
            p.prepare_ss2(files,"2027-02")
    def test_duplicate(self):
        files=month_files(2); n=next(iter(files)); files["other/"+n]=files[n]
        with self.assertRaisesRegex(p.Stop,"duplicate date"):
            p.prepare_ss2(files,"2027-02")
    def test_log_exclusion(self):
        files=month_files(2); files["TMP_SS2_20270201_EP032_POSTTEXT_LOG.md"]=b"LOG"
        self.assertEqual(len(p.prepare_ss2(files,"2027-02")[2]),28)
    def test_crlf(self):
        self.assertEqual(p.split_source("題\r\n\r\n　本文。\r\n".encode()),("題","　本文。"))
    def test_empty_and_invalid(self):
        for s in ("タイトルのみ","題\n\n　\n", "題\nタイトル\n\n本文"):
            with self.assertRaises(p.Stop): p.split_source(s.encode())
    def test_manifest(self):
        config=json.loads((p.HERE/"examples/manifest.example.json").read_text())
        raw="原稿の先頭タイトル\n\n　本文。\n".encode()
        folder,prefix,eps=p.prepare_manifest({"episode01.txt":raw},config,p.HERE)
        with tempfile.TemporaryDirectory() as t:
            out=Path(t)/"TMP_test.zip"
            result=p.build(out,folder,prefix,eps,Path(t)/"receipt.json")
            self.assertEqual(result["status"],"LOCAL_PACKAGE_VERIFIED_NOT_IMPORTED")
            with zipfile.ZipFile(out) as z:
                self.assertEqual(z.namelist(),["MY_WORK/about.txt","MY_WORK/0001.txt"])
                self.assertIn("　本文。\n\n",z.read("MY_WORK/0001.txt").decode())
            with self.assertRaises(p.Stop): p.build(out,folder,prefix,eps)
        config["episodes"][0]["source_title"]="誤った題"
        with self.assertRaisesRegex(p.Stop,"source title mismatch"):
            p.prepare_manifest({"episode01.txt":raw},config,p.HERE)
    def test_archive_duplicate_and_traversal(self):
        with tempfile.TemporaryDirectory() as t:
            f=Path(t)/"bad.zip"
            with zipfile.ZipFile(f,"w") as z: z.writestr("../bad.txt","bad")
            with self.assertRaisesRegex(p.Stop,"invalid relative path"): p.load_input(f)
    def test_verify_detects_tamper(self):
        folder,prefix,eps=p.prepare_ss2(month_files(2),"2027-02")
        expected,records,total=p.render(folder,prefix,eps)
        with tempfile.TemporaryDirectory() as t:
            out=Path(t)/"TMP_test.zip"
            with zipfile.ZipFile(out,"w") as z:
                for n,b in expected.items(): z.writestr(n,b+b"x" if n.endswith("0001.txt") else b)
            with self.assertRaisesRegex(p.Stop,"member mismatch"):
                p.verify(out,expected,records,total)

if __name__=="__main__":
    unittest.main()
