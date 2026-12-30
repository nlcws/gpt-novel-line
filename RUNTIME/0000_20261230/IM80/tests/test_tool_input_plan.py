import copy
import sys
import tempfile
import unittest
from pathlib import Path
from PIL import Image
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from validate_tool_input_plan import validate, sha, PlanError, digest

class TestPlan(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.dir=Path(self.tmp.name)
        self.sources=[]
        for i,owner in enumerate(("EA","NUL","NAL")):
            for role in ("IDENTITY","OUTFIT"):
                path=self.dir/f"{owner}_{role}.png"
                Image.new("RGBA",(10,9),(i*50, 20 if role=="OUTFIT" else 200,30,255)).save(path)
                self.sources.append(dict(id=f"{owner}_{role}",owner=owner,role=role,path=str(path),sha256=sha(path),locator=f"fixture/{path.name}",authority_scope=role))
        self.p=dict(review_id="R1",request_fingerprint="F1",generation_unit="one image",operation="GENERATE",capability=dict(tool="fixture_tool",basis="fixture cap 5",reference_mode="PATHS",reference_argument="referenced_image_paths",max_reference_images=5,operation="GENERATE"),sources=self.sources,transport_inputs=[dict(kind="DIRECT",path=s["path"],sha256=s["sha256"],source_ids=[s["id"]]) for s in self.sources],call_args=dict(prompt="one image",referenced_image_paths=[s["path"] for s in self.sources]))
    def tearDown(self): self.tmp.cleanup()
    def composite(self):
        p=copy.deepcopy(self.p)
        selected=[s for s in p["sources"] if s["id"] in ("EA_OUTFIT","NUL_OUTFIT")]
        canvas=Image.new("RGBA",(20,9))
        regions=[]
        for i,s in enumerate(selected):
            canvas.paste(Image.open(s["path"]),(i*10,0))
            regions.append(dict(source_id=s["id"],box=[i*10,0,(i+1)*10,9]))
        path=self.dir/"pair.png";canvas.save(path)
        ids=[s["id"] for s in selected]
        p["transport_inputs"]=[t for t in p["transport_inputs"] if t["source_ids"][0] not in ids]+[dict(kind="OUTFIT_COMPOSITE",source_ids=ids,regions=regions,path=str(path),sha256=sha(path))]
        p["call_args"]["referenced_image_paths"]=[t["path"] for t in p["transport_inputs"]]
        return p
    def fails(self,p, reason, *args):
        with self.assertRaisesRegex(PlanError,reason): validate(p,*args)
    def test_six_over_five(self): self.fails(self.p,"TOOL_CAP_EXCEEDED")
    def test_five_lossless(self): self.assertEqual(validate(self.composite())["transport_count"],5)
    def test_exact_approval(self):
        p=self.composite();self.assertEqual(validate(p,digest(p),p["call_args"])["phase"],"PREFLIGHT")
    def test_changed_args(self):
        p=self.composite();a=copy.deepcopy(p["call_args"]);a["prompt"]="changed";self.fails(p,"ACTUAL_ARGS_CHANGED",digest(p),a)
    def test_changed_plan(self):
        p=self.composite();d=digest(p);p["call_args"]["prompt"]="changed";self.fails(p,"STALE_APPROVED_PLAN",d,p["call_args"])
    def test_order(self):
        p=self.composite();p["call_args"]["referenced_image_paths"].reverse();self.fails(p,"ACTUAL_REFERENCE_ORDER")
    def test_omitted_source(self):
        p=self.composite();p["transport_inputs"].pop(0);p["call_args"]["referenced_image_paths"].pop(0);self.fails(p,"SOURCE_COVERAGE")
    def test_identity_composite(self):
        p=self.composite();p["sources"][1]["role"]="IDENTITY";self.fails(p,"COMPOSITE_ROLE")
    def test_hash(self):
        p=self.composite();p["sources"][0]["sha256"]="0"*64;self.fails(p,"IMAGE_HASH_MISMATCH")
    def test_composite_tamper(self):
        p=self.composite();t=p["transport_inputs"][-1];im=Image.open(t["path"]);im.putpixel((0,0),(1,2,3,5));im.save(t["path"]);t["sha256"]=sha(t["path"]);self.fails(p,"REGION_PIXELS_CHANGED")
    def test_overlap(self):
        p=self.composite();t=p["transport_inputs"][-1];t["regions"][1]["box"]=[9,0,19,9];self.fails(p,"REGION_OVERLAP")
    def test_unknown_cap(self):
        p=copy.deepcopy(self.p);p["capability"]["max_reference_images"]=None;p["capability"]["basis"]="not exposed";self.assertEqual(validate(p)["tool_limit"],"NOT_EXPOSED")
    def test_rough_no_sources(self):
        p=copy.deepcopy(self.p);p["sources"]=[];p["transport_inputs"]=[];p["call_args"]["referenced_image_paths"]=[];self.assertEqual(validate(p)["transport_count"],0)
    def test_edit_missing(self):
        p=self.composite();p["operation"]=p["capability"]["operation"]="EDIT";self.fails(p,"EDIT_TARGET_COUNT")
    def test_mixed_reference_mode(self):
        p=self.composite();p["call_args"]["num_last_images_to_include"]=1;self.fails(p,"MIXED_REFERENCE_MODE")
    def test_approval_only(self):
        p=self.composite();self.fails(p,"APPROVAL_AND_ARGS_REQUIRED",digest(p),None)

if __name__=="__main__": unittest.main()
