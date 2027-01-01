"""Local path-mode observable input validator. Does not call an image engine."""
import argparse
import hashlib
import json
from pathlib import Path
import sys

class PlanError(ValueError):
    pass

def need(ok, reason):
    if not ok:
        raise PlanError(reason)

def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()

def digest(value):
    raw = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)
    return hashlib.sha256(raw.encode()).hexdigest()

def check_image(path, expected):
    p = Path(path)
    need(p.is_absolute() and p.is_file(), "MISSING_ABSOLUTE_IMAGE")
    need(sha(p) == expected, "IMAGE_HASH_MISMATCH")
    from PIL import Image
    with Image.open(p) as im:
        im.verify()

def validate(plan, approved_digest=None, actual_args=None):
    from PIL import Image, ImageChops
    for key in ("review_id","request_fingerprint","generation_unit"):
        need(isinstance(plan[key], str) and bool(plan[key].strip()), "MISSING_"+key)
    need(plan["operation"] in ("GENERATE","EDIT"), "OPERATION")
    cap = plan["capability"]
    need(cap["reference_mode"] == "PATHS", "UNSUPPORTED_LOCAL_REFERENCE_MODE")
    need(bool(cap["tool"] and cap["basis"]), "CAPABILITY_BASIS_REQUIRED")
    limit = cap["max_reference_images"]
    need(limit is None or type(limit) is int and limit >= 0, "INVALID_CAP")
    need(cap["operation"] == plan["operation"], "OPERATION_MISMATCH")
    args = plan["call_args"]
    need(isinstance(args["prompt"], str) and bool(args["prompt"].strip()), "EMPTY_PROMPT")
    need("num_last_images_to_include" not in args, "MIXED_REFERENCE_MODE")
    key = cap["reference_argument"]
    need(isinstance(key,str) and key not in ("prompt","num_last_images_to_include"), "BAD_REFERENCE_ARGUMENT")
    refs = args.get(key, [])
    need(isinstance(refs,list) and all(isinstance(x,str) for x in refs), "BAD_REFERENCE_ARGUMENT")
    src = {}
    allowed = {"IDENTITY","BODY","EDIT_TARGET","OUTFIT","ACCESSORY","PART","EXPRESSION","BEHAVIOR","STYLE","EVENT","SUPPORT"}
    for s in plan["sources"]:
        need(bool(s["id"] and s["owner"] and s["locator"] and s["authority_scope"]), "SOURCE_METADATA")
        need(s["id"] not in src and s["role"] in allowed, "SOURCE_ID_OR_ROLE")
        check_image(s["path"],s["sha256"])
        src[s["id"]] = s
    need(len([s for s in src.values() if s["role"]=="EDIT_TARGET"]) == (1 if plan["operation"]=="EDIT" else 0), "EDIT_TARGET_COUNT")
    covered, ordered = [], []
    for t in plan["transport_inputs"]:
        check_image(t["path"],t["sha256"])
        ordered.append(t["path"])
        ids = t["source_ids"]
        need(isinstance(ids,list) and ids and all(i in src for i in ids), "UNKNOWN_OR_EMPTY_SOURCE")
        covered.extend(ids)
        if t["kind"] == "DIRECT":
            need(len(ids)==1 and t["path"]==src[ids[0]]["path"] and t["sha256"]==src[ids[0]]["sha256"], "DIRECT_SOURCE_MISMATCH")
        elif t["kind"] == "OUTFIT_COMPOSITE":
            need(len(ids)>=2 and all(src[i]["role"] in {"OUTFIT","ACCESSORY","PART"} for i in ids), "COMPOSITE_ROLE")
            regions=t["regions"]
            need(sorted(x["source_id"] for x in regions)==sorted(ids), "COMPOSITE_MAPPING")
            seen=[]
            with Image.open(t["path"]) as composite:
                need(composite.format=="PNG", "COMPOSITE_NOT_LOSSLESS_PNG")
                canvas=composite.convert("RGBA")
                for region in regions:
                    box=region["box"]
                    need(len(box)==4 and all(type(v) is int for v in box),"REGION_COORD")
                    x,y,X,Y=box
                    need(0<=x<X<=canvas.width and 0<=y<Y<=canvas.height,"REGION_BOUNDS")
                    for a,b,A,B in seen:
                        need(X<=a or A<=x or Y<=b or B<=y,"REGION_OVERLAP")
                    seen.append(box)
                    with Image.open(src[region["source_id"]]["path"]) as original:
                        original=original.convert("RGBA")
                        need(original.size==(X-x,Y-y),"REGION_RESIZED_OR_CROPPED")
                        diff=ImageChops.difference(original,canvas.crop(box))
                        need(all(v==0 for extrema in diff.getextrema() for v in extrema),"REGION_PIXELS_CHANGED")
        else:
            raise PlanError("TRANSPORT_KIND")
    need(len(covered)==len(set(covered)) and set(covered)==set(src),"SOURCE_COVERAGE")
    need(ordered==refs and len(ordered)==len(set(ordered)), "ACTUAL_REFERENCE_ORDER")
    need(limit is None or len(ordered)<=limit,"TOOL_CAP_EXCEEDED")
    result_digest=digest(plan)
    if approved_digest is not None or actual_args is not None:
        need(approved_digest is not None and actual_args is not None,"APPROVAL_AND_ARGS_REQUIRED")
        need(result_digest==approved_digest,"STALE_APPROVED_PLAN")
        need(digest(actual_args)==digest(args),"ACTUAL_ARGS_CHANGED")
    return {"status":"LOCAL_INPUT_PLAN_PASS","phase":"PREFLIGHT" if approved_digest is not None else "PREPARE","plan_digest":result_digest,"raw_sources":len(src),"transport_count":len(ordered),"tool_limit":limit if limit is not None else "NOT_EXPOSED","provider_receipt":"UNOBSERVABLE","host_execution":"NOT_TESTED"}

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("plan",type=Path)
    ap.add_argument("--approved-digest")
    ap.add_argument("--actual-args",type=Path)
    ns=ap.parse_args()
    try:
        plan=json.loads(ns.plan.read_text())
        args=json.loads(ns.actual_args.read_text()) if ns.actual_args else None
        print(json.dumps(validate(plan,ns.approved_digest,args),ensure_ascii=False))
    except (ValueError,KeyError,TypeError,OSError,ImportError) as e:
        print(json.dumps({"status":"FAIL_TOOL_INPUT_PLAN","reason":str(e)},ensure_ascii=False))
        return 1
    return 0

if __name__=="__main__":
    sys.exit(main())
