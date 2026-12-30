import unittest, tempfile, json, ast
from pathlib import Path
from runtime.kc_resource_entry import prepare

def keys():
    return {
        "schema_version":"PROJECT_EXTERNAL_KEYS_v002",
        "project_id":"KOUSEI_PROJECT",
        "services":{
            "dropbox":{"enabled":True,"runtime_folders":{"KOUSEI_KOUBOU":"ns:12345//Projects/KOUSEI"}},
            "paper":{"enabled":True,"document_id":"id:paper-kousei-test"},
            "notion":{"enabled":False,"page_id":None},
            "slack":{"enabled":True,"channel_id":"C_TEST_KOUSEI_01"}
        }
    }



def paper_state():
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
        "work_state":{"previous":"P","current":"C","next":"N","holds":[],"references":[],"stop_lock":["Projectマウントを正本とする"],"work_unit":"KOUSEI-ERAM-001","convergence_state":"PROVISIONAL"},
        "history":{"max_items":5,"items":[]},
        "counter_policy":{"count_with_normal_ram_update":True,"host_auto_count":False,"host_auto_thread_transfer":False,"recent_event_ids_max":5}
    }


def paper_read():
    section="ram-section"
    lines=[{"sectionId":"preamble","sectionLine":0,"markdown":"Memo preamble","receipt":"preamble-r"},
           {"sectionId":section,"sectionLine":0,"markdown":"## 構成工房｜外部RAM（暫定）","receipt":"heading-r"}]
    for i,line in enumerate(json.dumps(paper_state(),ensure_ascii=False,indent=2).splitlines(),1):
        lines.append({"sectionId":section,"sectionLine":i,"markdown":line,"receipt":f"line-{i}"})
    return {"docId":"id:paper-kousei-test","revision":"23","sectionLines":lines}


class KcEntryTests(unittest.TestCase):
    def _stub_preflight(self):
        import runtime.kc_resource_entry as m
        old=m.assess
        m.assess=lambda *a: {"status":"STRUCTURAL_PASS_CANDIDATE_ONLY","issues":[]}
        return m,old

    def test_optional_bridge_is_not_imported_at_module_scope(self):
        import runtime.kc_resource_entry as m
        tree=ast.parse(Path(m.__file__).read_text(encoding="utf-8"))
        top_level_imports=set()
        for node in tree.body:
            if isinstance(node,ast.Import):
                top_level_imports.update(x.name for x in node.names)
            elif isinstance(node,ast.ImportFrom) and node.module:
                top_level_imports.add(node.module)
        self.assertFalse(any("optional_resource_bridge" in x for x in top_level_imports))

    def test_first_boot_without_key_asks_once(self):
        m,old=self._stub_preflight()
        try:
            with tempfile.TemporaryDirectory() as td:
                r=prepare(".",td,"000_KC.zip","paper","READ",first_boot=True)
                self.assertEqual(r["decision"],"ASK_ONCE_IF_PROJECT_FIRST_BOOT")
                self.assertTrue(r["runtimeBootAllowed"])
        finally: m.assess=old

    def test_missing_key_outside_first_boot_is_nonblocking(self):
        m,old=self._stub_preflight()
        try:
            with tempfile.TemporaryDirectory() as td:
                r=prepare(".",td,"000_KC.zip","paper","READ",first_boot=False)
                self.assertEqual(r["decision"],"DISABLED_NO_FILE")
                self.assertTrue(r["runtimeBootAllowed"])
        finally: m.assess=old

    def test_key_candidate_prepares_host_request_only_from_project_root(self):
        m,old=self._stub_preflight()
        try:
            with tempfile.TemporaryDirectory() as td:
                p=Path(td)/"PROJECT_EXTERNAL_KEYS.json"
                p.write_text(json.dumps(keys()),encoding="utf-8")
                r=prepare(".",td,"000_KC.zip","paper","READ")
                self.assertEqual(r["decision"],"HOST_CONNECTOR_ACTION_REQUIRED")
                self.assertFalse(r["actualHostActionPerformed"])
        finally: m.assess=old

    def test_notion_search_request_uses_configured_project_root(self):
        m,old=self._stub_preflight()
        try:
            with tempfile.TemporaryDirectory() as td:
                k=keys()
                k["services"]["notion"]={"enabled":True,
                    "page_id":"notion-root-kousei-test"}
                p=Path(td)/"PROJECT_EXTERNAL_KEYS.json"
                p.write_text(json.dumps(k),encoding="utf-8")
                r=prepare(".",td,"000_KC.zip","notion","SEARCH",
                          {"query":"表現知識"})
                self.assertEqual(r["decision"],"HOST_CONNECTOR_ACTION_REQUIRED")
                self.assertEqual(r["resourceRequest"]["hostCapability"],"notion.search")
                self.assertEqual(r["resourceRequest"]["payload"]["page_url"],
                                 "notion-root-kousei-test")
                self.assertTrue(r["runtimeBootAllowed"])
                self.assertFalse(r["actualHostActionPerformed"])
        finally: m.assess=old

    def test_invalid_project_key_does_not_block_normal_boot(self):
        m,old=self._stub_preflight()
        try:
            with tempfile.TemporaryDirectory() as td:
                p=Path(td)/"PROJECT_EXTERNAL_KEYS.json"
                p.write_text('{"bad":true}',encoding="utf-8")
                r=prepare(".",td,"000_KC.zip","paper","READ")
                self.assertEqual(r["decision"],"OPTIONAL_RESOURCE_REJECTED")
                self.assertTrue(r["runtimeBootAllowed"])
        finally: m.assess=old

    def test_paper_ram_update_is_wired_through_kc_entry_and_proposal_only(self):
        m,old=self._stub_preflight()
        try:
            with tempfile.TemporaryDirectory() as td:
                p=Path(td)/"PROJECT_EXTERNAL_KEYS.json"
                p.write_text(json.dumps(keys()),encoding="utf-8")
                r=prepare(".",td,"000_KC.zip","paper","RAM_UPDATE",
                    paper_read=paper_read(),
                    thread_key="KOUSEI-20261206-NEXT-01",
                    event_id="KOUSEI-20261206-NEXT-01:RALLY:0001",
                    work_state={"current":"Paper RAM統合経路を接続","next":"Slack/Dropbox残件を確認"},
                    first_pair_completed=True,
                    activation_evidence="A completed user request and assistant final response pair exists")
                self.assertEqual(r["decision"],"HOST_CONNECTOR_ACTION_REQUIRED")
                self.assertEqual(r["resourceRequest"]["docRef"],keys()["services"]["paper"]["document_id"])
                self.assertEqual(r["resourceRequest"]["baseRevision"],"23")
                self.assertEqual(r["hostAuthorizationRequest"]["hostCapability"],"paper.apply_markdown")
                self.assertTrue(r["hostMustVerifyExplicitUserApproval"])
                self.assertTrue(r["postWriteReadRequired"])
                self.assertFalse(r["actualHostActionPerformed"])
        finally: m.assess=old

    def test_paper_ram_update_holds_without_first_pair_evidence(self):
        m,old=self._stub_preflight()
        try:
            with tempfile.TemporaryDirectory() as td:
                (Path(td)/"PROJECT_EXTERNAL_KEYS.json").write_text(json.dumps(keys()),encoding="utf-8")
                r=prepare(".",td,"000_KC.zip","paper","RAM_UPDATE",
                    paper_read=paper_read(),
                    thread_key="KOUSEI-20261206-NEXT-01",
                    event_id="KOUSEI-20261206-NEXT-01:RALLY:0001",
                    work_state={"current":"C","next":"N"})
                self.assertEqual(r["decision"],"PAPER_RAM_NEXT_THREAD_FIRST_PAIR_NOT_VERIFIED")
                self.assertFalse(r["actualHostActionPerformed"])
        finally: m.assess=old

    def test_paper_ram_update_rejects_wrong_document(self):
        m,old=self._stub_preflight()
        try:
            with tempfile.TemporaryDirectory() as td:
                (Path(td)/"PROJECT_EXTERNAL_KEYS.json").write_text(json.dumps(keys()),encoding="utf-8")
                doc=paper_read(); doc["docId"]="id:other"
                r=prepare(".",td,"000_KC.zip","paper","RAM_UPDATE",
                    paper_read=doc,thread_key="KOUSEI-20261206-NEXT-01",
                    event_id="KOUSEI-20261206-NEXT-01:RALLY:0001",
                    work_state={"current":"C","next":"N"})
                self.assertEqual(r["decision"],"PAPER_RAM_HOLD")
                self.assertEqual(r["reason"],"PAPER_DOCUMENT_ID_MISMATCH")
        finally: m.assess=old

    def test_paper_ram_update_requires_normal_ram_work_state(self):
        m,old=self._stub_preflight()
        try:
            with tempfile.TemporaryDirectory() as td:
                (Path(td)/"PROJECT_EXTERNAL_KEYS.json").write_text(json.dumps(keys()),encoding="utf-8")
                r=prepare(".",td,"000_KC.zip","paper","RAM_UPDATE",
                    paper_read=paper_read(),thread_key="KOUSEI-20261206-NEXT-01",
                    event_id="KOUSEI-20261206-NEXT-01:RALLY:0001")
                self.assertEqual(r["decision"],"PAPER_RAM_HOLD")
                self.assertEqual(r["reason"],"NORMAL_RAM_WORK_STATE_REQUIRED")
        finally: m.assess=old


if __name__=="__main__":
    unittest.main(verbosity=2)
