import unittest
import json
from runtime.paper_external_ram import (
    prepare_rally_update, prepare_paper_apply_request,
    extract_external_ram, prepare_paper_ram_update,
)


def state():
    return {
        "schema":"KOSEI_PAPER_EXTERNAL_RAM_V001",
        "status":"PROVISIONAL_COMMON_MEMO_ONLY",
        "project_key":"KOUSEI_PROJECT",
        "runtime_id":"KOUSEI_KOUBOU",
        "authority":{"source_of_truth":"PROJECT_MOUNT","paper_role":"WORKING_STATE_AND_HANDOFF_ONLY","may_promote_canon_or_authority":False,"optional":True},
        "thread_state":{
            "current":{"thread_label":"構成工房５","thread_key":None,"rally_count":None,"limit":50,"status":"UNKNOWN_EARLY_HANDOFF","last_event_id":None,"recent_event_ids":[]},
            "next":{"thread_key":"KOUSEI-20261206-NEXT-01","rally_count":0,"limit":50,"last_event_id":"INIT-KOUSEI-20261206-NEXT-01","status":"PREPARED_NOT_ACTIVE"}
        },
        "work_state":{"previous":"Paper共通メモの読取確認","current":"外部RAM暫定版の作成","next":"設計さんが接続・運用仕様を仕上げる","holds":["Paperの毎回更新・別チャット再読は未検証","Host自動カウント・自動スレッド移動は未対応"],"references":["000_KC.zip"],"stop_lock":["Projectマウントを正本とする"],"work_unit":"KOUSEI-ERAM-001","convergence_state":"PROVISIONAL","update_state":"READ_UPDATE_VERIFY_REQUIRED"},
        "history":{"max_items":5,"items":[]},
        "counter_policy":{"count_with_normal_ram_update":True,"host_auto_count":False,"host_auto_thread_transfer":False,"recent_event_ids_max":5}
    }


def paper_doc(s=None):
    s = s or state()
    lines=[]
    section_id="section-1"
    lines.append({"sectionId":section_id,"sectionLine":0,"markdown":"## 構成工房｜外部RAM（暫定）","receipt":"head-r"})
    for i,line in enumerate(json.dumps(s,ensure_ascii=False,indent=2).splitlines(),1):
        lines.append({"sectionId":section_id,"sectionLine":i,"markdown":line,"receipt":f"line-{i}"})
    lines.append({"sectionId":section_id,"sectionLine":len(lines),"markdown":"","receipt":"trailing-blank"})
    lines.insert(0,{"sectionId":"preamble","sectionLine":0,"markdown":"Memo preamble","receipt":"pre-r"})
    return {"docId":"id:paper-kousei-test","revision":"23","sectionLines":lines}


class PaperRamTests(unittest.TestCase):
    THREAD="KOUSEI-20261206-NEXT-01"
    EVENT=f"{THREAD}:RALLY:0001"
    EVIDENCE="First completed user request/assistant final response pair in this thread"

    def test_prepared_next_requires_first_pair_evidence(self):
        r=prepare_rally_update(state(),self.THREAD,self.EVENT,{"current":"C","next":"N"})
        self.assertEqual(r["state"],"NEXT_THREAD_FIRST_PAIR_NOT_VERIFIED")
        self.assertFalse(r["writeRequested"])

    def test_first_completed_rally_promotes_prepared_thread(self):
        r=prepare_rally_update(state(),self.THREAD,self.EVENT,
            {"current":"外部リソース接続ブリッジ候補を製造","next":"Paper更新提案の検証"},
            first_pair_completed=True,activation_evidence=self.EVIDENCE)
        self.assertEqual(r["state"],"UPDATE_PROPOSAL")
        self.assertEqual(r["count"],1)
        self.assertEqual(r["thread_slot"],"next")
        self.assertEqual(r["proposed"]["thread_state"]["current"]["thread_key"],self.THREAD)
        self.assertNotIn("next",r["proposed"]["thread_state"])
        self.assertFalse(r["proposed"]["authority"]["may_promote_canon_or_authority"])
        self.assertEqual(len(r["proposed"]["history"]["items"]),1)
        self.assertEqual(r["proposed"]["history"]["max_items"],5)

    def test_duplicate_event_does_not_increment(self):
        s=state()
        s["thread_state"]["current"]={"thread_key":self.THREAD,"rally_count":1,"limit":50,
            "status":"ACTIVE","last_event_id":self.EVENT,"recent_event_ids":[self.EVENT]}
        s["thread_state"].pop("next")
        r=prepare_rally_update(s,self.THREAD,self.EVENT)
        self.assertEqual(r["state"],"DUPLICATE_NO_INCREMENT")

    def test_wrong_event_id_is_rejected(self):
        r=prepare_rally_update(state(),self.THREAD,f"{self.THREAD}:RALLY:0002",
            first_pair_completed=True,activation_evidence=self.EVIDENCE)
        self.assertEqual(r["state"],"RALLY_EVENT_ID_MISMATCH")
        self.assertEqual(r["expected_event_id"],self.EVENT)

    def test_wrong_thread_stops(self):
        self.assertEqual(prepare_rally_update(state(),"OTHER","evt")["state"],"THREAD_KEY_MISMATCH")

    def test_unknown_current_does_not_increment(self):
        self.assertEqual(prepare_rally_update(state(),"構成工房５","evt")["state"],"UNKNOWN_NO_INCREMENT")

    def test_inactive_current_does_not_increment(self):
        s=state()
        s["thread_state"]["current"]={"thread_key":"T","rally_count":0,"limit":50,"status":"PREPARED_NOT_ACTIVE"}
        self.assertEqual(prepare_rally_update(s,"T","T:RALLY:0001")["state"],"THREAD_STATE_NOT_ACTIVE")

    def test_limit_reached_requires_transfer(self):
        s=state()
        s["thread_state"]["current"]={"thread_label":"T","thread_key":"T","rally_count":50,"limit":50,"status":"ACTIVE","last_event_id":None,"recent_event_ids":[]}
        self.assertEqual(prepare_rally_update(s,"T","T:RALLY:0051")["state"],"TRANSFER_REQUIRED")

    def test_history_kept_to_five(self):
        s=state()
        s["thread_state"]["current"]={"thread_label":"T","thread_key":"T","rally_count":10,"limit":50,"status":"ACTIVE","last_event_id":None,"recent_event_ids":[]}
        s["history"]["items"]=[{"event_id":str(i)} for i in range(5)]
        r=prepare_rally_update(s,"T","T:RALLY:0011",{"current":"C","next":"N"})
        self.assertEqual(len(r["proposed"]["history"]["items"]),5)
        self.assertEqual(r["proposed"]["history"]["items"][-1]["event_id"],"T:RALLY:0011")

    def test_history_limit_cannot_exceed_five(self):
        with self.assertRaises(ValueError):
            prepare_rally_update(state(),self.THREAD,self.EVENT,max_history=6,
                first_pair_completed=True,activation_evidence=self.EVIDENCE)

    def test_apply_request_is_proposal_only_and_removes_trailing_blank(self):
        s=state()
        p=prepare_rally_update(s,self.THREAD,self.EVENT,{"current":"C","next":"N"},
            first_pair_completed=True,activation_evidence=self.EVIDENCE)["proposed"]
        req=prepare_paper_apply_request(paper_doc(s),p)
        self.assertEqual(req["hostCapability"],"paper.apply_markdown")
        self.assertEqual(req["baseRevision"],"23")
        self.assertTrue(req["hostMustVerifyExplicitUserApproval"])
        self.assertFalse(req["runtimeWriteAuthorized"])
        self.assertIn('"rally_count": 1',req["bodyMarkdown"])
        self.assertFalse(req["bodyMarkdown"].endswith("\n"))

    def test_extracts_live_ram_section(self):
        self.assertEqual(extract_external_ram(paper_doc())["project_key"],"KOUSEI_PROJECT")

    def test_bulk_apply_holds_if_comment_threads_exist(self):
        s=state()
        proposal=prepare_rally_update(s,self.THREAD,self.EVENT,{"current":"C","next":"N"},
            first_pair_completed=True,activation_evidence=self.EVIDENCE)["proposed"]
        doc=paper_doc(s); doc["threads"]=[{"thread_id":"comment-1"}]
        with self.assertRaisesRegex(ValueError,"PAPER_COMMENT_THREADS_PRESENT_BULK_REWRITE_HOLD"):
            prepare_paper_apply_request(doc,proposal)

    def test_full_paper_ram_transition_is_proposal_only(self):
        r=prepare_paper_ram_update(paper_doc(),self.THREAD,self.EVENT,{"current":"C","next":"N"},
            first_pair_completed=True,activation_evidence=self.EVIDENCE)
        self.assertEqual(r["state"],"UPDATE_PROPOSAL")
        self.assertFalse(r["paperRequest"]["runtimeWriteAuthorized"])
        self.assertTrue(r["paperRequest"]["hostMustVerifyExplicitUserApproval"])

if __name__ == "__main__":
    unittest.main(verbosity=2)
