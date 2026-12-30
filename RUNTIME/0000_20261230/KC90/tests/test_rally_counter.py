import importlib.util
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("rally_counter", ROOT / "runtime" / "rally_counter.py")
r = importlib.util.module_from_spec(spec)
spec.loader.exec_module(r)


class RallyCounterTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.state = self.root / "external_project" / "rally.json"

    def test_phases_all_boundaries(self):
        cases = {0: "NORMAL", 39: "NORMAL", 40: "PREPARE_HANDOFF",
                 44: "PREPARE_HANDOFF", 45: "BUILD_HANDOFF",
                 47: "BUILD_HANDOFF", 48: "FINAL_PREFLIGHT",
                 49: "FINAL_PREFLIGHT", 50: "TRANSFER_REQUIRED", 51: "OVER_LIMIT_STOP"}
        for c, expected in cases.items():
            self.assertEqual(r.phase_for(c), expected, c)

    def test_remain_at_40_45_48_50(self):
        for x, remain in [(40, 10), (45, 5), (48, 2), (50, 0)]:
            self.assertEqual(r.report(x)["remaining"], remain)

    def test_early_project_limit(self):
        self.assertEqual(r.phase_for(35, 35), "TRANSFER_REQUIRED")
        self.assertEqual(r.phase_for(34, 35), "NORMAL")

    def test_late_project_limit_disallowed(self):
        for n in (0, 51, 900, -1):
            with self.assertRaises(r.CounterError): r.phase_for(40, n)

    def test_bad_counts(self):
        for n in (-1, True, "12", 2.5):
            with self.assertRaises(r.CounterError):r.phase_for(n)

    def test_unknown_forces_early_transfer(self):
        self.assertEqual(r.report(None)["phase"], "UNKNOWN_EARLY_TRANSFER")
        self.assertIsNone(r.report(None)["remaining"])
        self.assertEqual(r.report(12, early=True)["phase"], "UNKNOWN_EARLY_TRANSFER")

    def test_normal_init_and_advance(self):
        self.assertEqual(r.init_state(self.state, "thread-A")["count"], 0)
        out = r.advance(self.state, "thread-A", "message-1")
        self.assertEqual((out["count"], out["remaining"]), (1,49))
        self.assertFalse(out["idempotent_replay"])

    def test_duplicate_event_is_idempotent(self):
        r.init_state(self.state, "A")
        r.advance(self.state, "A", "key-1")
        out = r.advance(self.state, "A", "key-1")
        self.assertTrue(out["idempotent_replay"])
        self.assertEqual(out["count"], 1)

    def test_duplicate_earlier_event_is_idempotent(self):
        r.init_state(self.state, "A")
        r.advance(self.state, "A", "key-1")
        r.advance(self.state, "A", "key-2")
        self.assertEqual(r.advance(self.state, "A", "key-1")["count"], 2)

    def test_reject_reinit_existing_state(self):
        r.init_state(self.state, "A")
        with self.assertRaises(r.CounterError):r.init_state(self.state, "B")

    def test_reject_other_thread(self):
        r.init_state(self.state, "A")
        with self.assertRaises(r.CounterError):r.advance(self.state, "B", "key-1")

    def test_nonzero_seed_requires_basis(self):
        with self.assertRaises(r.CounterError):r.init_state(self.state, "A", count=20)
        self.assertEqual(r.init_state(self.state, "A", count=20, basis="transcript count")["count"], 20)

    def test_reject_advance_when_at_limit(self):
        r.init_state(self.state, "A", count=50, basis="transcript")
        with self.assertRaises(r.CounterError):r.advance(self.state, "A", "51st")

    def test_unknown_and_recovery(self):
        r.init_state(self.state, "A", count=20, basis="transcript")
        out = r.unknown(self.state, "A", "source truncated")
        self.assertEqual(out["phase"], "UNKNOWN_EARLY_TRANSFER")
        self.assertEqual(out["last_known_count"], 20)
        with self.assertRaises(r.CounterError):r.advance(self.state, "A", "key")
        rec = r.reconcile(self.state, "A", 21, "counted conversation")
        self.assertEqual(rec["count"], 21)
        self.assertEqual(r.advance(self.state, "A", "key")["count"], 22)

    def test_reconcile_must_not_silently_go_back(self):
        r.init_state(self.state, "A", count=20, basis="counted")
        with self.assertRaises(r.CounterError):r.reconcile(self.state, "A", 19, "oops")

    def test_malformed_state_stops(self):
        self.state.parent.mkdir(parents=True)
        self.state.write_text('{"schema": "wrong"}')
        with self.assertRaises(r.CounterError):r._read_state(self.state)

    def test_no_host_visibility_claim(self):
        p = r.report(21)
        self.assertFalse(p["host_count_verified"])
        self.assertFalse(p["automatic_host_monitoring"])
        self.assertFalse(p["automatic_host_transfer"])

    def test_cli_stateless_assess(self):
        proc = subprocess.run([sys.executable, str(ROOT / "runtime" / "rally_counter.py"),
                               "assess", "--count", "45"], capture_output=True, text=True)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assertEqual(json.loads(proc.stdout)["phase"], "BUILD_HANDOFF")

    def test_cli_advance_duplicate(self):
        cli = str(ROOT / 'runtime' / 'rally_counter.py')
        def call(*cmd):
            return subprocess.run([sys.executable, cli, *cmd],capture_output=True,text=True)
        self.assertEqual(call('init','--state',str(self.state),'--thread-id','A').returncode,0)
        args=['advance','--state',str(self.state),'--thread-id','A','--event-id','turn1']
        self.assertEqual(json.loads(call(*args).stdout)['count'],1)
        self.assertTrue(json.loads(call(*args).stdout)['idempotent_replay'])
        self.assertEqual(json.loads(call('status','--state',str(self.state)).stdout)['count'],1)

    def test_stored_count_above_limit_stops(self):
        r.init_state(self.state,"A")
        data=json.loads(self.state.read_text())
        data['count']=51
        self.state.write_text(json.dumps(data))
        with self.assertRaises(r.CounterError):r._read_state(self.state)

    def test_early_mark_does_not_modify_runtime_zip(self):
        r.init_state(self.state, "A")
        r.unknown(self.state, "A", "cannot count")
        self.assertTrue(self.state.exists())
        self.assertFalse((ROOT / "runtime" / "rally.json").exists())

if __name__ == '__main__':
    unittest.main()

class AutoTriggerReportTest(unittest.TestCase):
    def test_rally50_only(self):
        for x in [0,39,40,45,48,49,51]:
            self.assertFalse(r.report(x)['mt00_rally50_trigger']['activation_required'])
        self.assertTrue(r.report(50)['mt00_rally50_trigger']['activation_required'])
        self.assertFalse(r.report(None)['mt00_rally50_trigger']['activation_required'])
        self.assertFalse(r.report(50,early=True)['mt00_rally50_trigger']['activation_required'])
