import importlib.util, unittest, tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('mt00_trigger',ROOT/'runtime/mt00_trigger.py')
import sys
sys.path.insert(0,str(ROOT/'runtime'))
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)

class ConditionalActivationTest(unittest.TestCase):
    def test_explicit_unchanged_at_early_rallies(self):
        for count in [0,10,39,40,45,48,49,50]:
            self.assertEqual(m.activation('USER_EXPLICIT',count,'T','')['origin'],'USER_EXPLICIT')
    def test_auto_allowed_only_at_exact_fifty(self):
        for count in [None,0,40,45,48,49,51,99]:
            with self.assertRaises(m.TriggerError):m.activation('RUNTIME_AUTO',count,'T','transcript')
        valid=m.activation('RUNTIME_AUTO',50,'T','transcript')
        self.assertEqual(valid['rallyTrigger']['count'],50)
        self.assertEqual(valid['rallyTrigger']['authority'],'USER_PREAUTHORIZED_2026_11_24')
    def test_auto_rejects_unverified_or_invalid_basis(self):
        for basis,bt in [('', 'THREAD_TRANSCRIPT'),('observed','UNKNOWN')]:
            with self.assertRaises(m.TriggerError):m.activation('RUNTIME_AUTO',50,'T',basis,bt)
    def test_unknown_thread_is_stop(self):
        with self.assertRaises(m.TriggerError):m.activation('RUNTIME_AUTO',50,'','basis')
    def test_foreign_autodispatch_not_allowed(self):
        with self.assertRaises(m.TriggerError):m.activation('DESIGNER_AUTO',50,'T','observed')
    def test_missing_kc_is_stop(self):
        with self.assertRaises(OSError):m.verified_payload(Path('/path/not/present.zip'))
