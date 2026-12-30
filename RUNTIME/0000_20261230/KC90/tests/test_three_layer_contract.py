"""Contract invariants only; these checks do not prove model reasoning or host E2E."""
import unittest, json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class TriLayerContractTests(unittest.TestCase):
 def test_identity_and_doc_are_readable(self):
  j=json.loads((ROOT/'RUNTIME_IDENTITY.json').read_text(encoding='utf8'))
  self.assertEqual(j['version'],'v001')
  self.assertEqual(j['short_id'],'KC90')
  self.assertEqual(j['runtime_id'],'KOUSEI_KOUBOU')
  self.assertEqual(j['status'],'FORMAL_RELEASE')
  self.assertIn('KOSEI_MODEL_RUNTIME_MOUNT_LAYERS_V001',j['interface_contracts'])
  for n in ['policy/MODEL_RUNTIME_MOUNT_BOUNDARY.md','knowledge/00_READ_FIRST.md','knowledge/RUNTIME_MANUFACTURING_PREREQUISITES.md','knowledge/ENGINEERING_VALIDATION_GUIDE.md']:
   self.assertTrue((ROOT/n).is_file(),n)
 def test_formal_runtime_cli_name_has_no_beta_suffix(self):
  t=(ROOT/'runtime/kousei.py').read_text(encoding='utf8')
  self.assertIn("prog='構成工房 Runtime'",t)
  self.assertNotIn("prog='構成工房β'",t)
 def test_model_judgement_not_fixed(self):
  t=(ROOT/'policy/MODEL_RUNTIME_MOUNT_BOUNDARY.md').read_text(encoding='utf8')
  for w in ['Model','Runtime','Mount','思考内容','ZERO_START']:
   self.assertIn(w,t)
 def test_forge_limit_remains_explicit(self):
  t=(ROOT/'knowledge/RUNTIME_MANUFACTURING_PREREQUISITES.md').read_text(encoding='utf8')
  self.assertIn('雛形',t);self.assertIn('G-002',t)
 def test_existing_rally50_engine_kept(self):
  self.assertTrue((ROOT/'runtime/rally_counter.py').exists())
  self.assertTrue((ROOT/'runtime/mt00_trigger.py').exists())
 def test_runtime_core_does_not_import_optional_bridge(self):
  core=(ROOT/'runtime/kousei.py').read_text(encoding='utf8')
  self.assertNotIn('optional_resource_bridge',core)
  self.assertNotIn('kc_resource_entry',core)
if __name__=='__main__': unittest.main()
