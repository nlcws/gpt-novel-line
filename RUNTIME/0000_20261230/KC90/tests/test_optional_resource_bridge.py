import ast
import json
import tempfile
import unittest
from pathlib import Path

from runtime.optional_resource_bridge import (
    BridgeError, build_host_request, inspect_external_key_state,
    normalize_host_failure, prepare_from_mount, validate_project_keys,
)

def keys(project="PROJECT_ALPHA", runtime="WRITER_A"):
    return {
        "schema_version": "PROJECT_EXTERNAL_KEYS_v002",
        "project_id": project,
        "services": {
            "dropbox": {"enabled": True, "runtime_folders": {runtime: "/team/project-alpha/writer-a"}},
            "paper": {"enabled": False, "document_id": None},
            "notion": {"enabled": True, "page_id": "notion-root-alpha"},
            "slack": {"enabled": False, "channel_id": None},
        },
    }

class PortableBridgeTests(unittest.TestCase):
    def test_arbitrary_project_and_runtime_ids_are_supported(self):
        self.assertEqual(validate_project_keys(keys(), "PROJECT_ALPHA", "WRITER_A")["project_id"], "PROJECT_ALPHA")
        self.assertEqual(validate_project_keys(keys("PROJECT_BETA","EDITOR_B"), "PROJECT_BETA", "EDITOR_B")["project_id"], "PROJECT_BETA")

    def test_project_id_is_checked_against_caller_identity(self):
        with self.assertRaisesRegex(BridgeError, "PROJECT_ID_MISMATCH"):
            validate_project_keys(keys(), "PROJECT_BETA", "WRITER_A")

    def test_runtime_id_is_checked_against_project_folder_map(self):
        with self.assertRaisesRegex(BridgeError, "DROPBOX_RUNTIME_LOCATOR_MISSING"):
            validate_project_keys(keys(), "PROJECT_ALPHA", "EDITOR_B")

    def test_all_services_disabled_is_valid(self):
        k = keys()
        k["services"] = {
            "dropbox":{"enabled":False,"runtime_folders":{}},
            "paper":{"enabled":False,"document_id":None},
            "notion":{"enabled":False,"page_id":None},
            "slack":{"enabled":False,"channel_id":None},
        }
        self.assertEqual(validate_project_keys(k,"PROJECT_ALPHA","WRITER_A"),k)

    def test_missing_keys_never_blocks_runtime(self):
        r = inspect_external_key_state([], "PROJECT_ALPHA", "WRITER_A")
        self.assertEqual(r["decision"], "OPTIONAL_RESOURCE_NOT_CONFIGURED")
        self.assertTrue(r["runtimeBootAllowed"])
        self.assertEqual(r["fallback"], "CONTINUE_WITH_PROJECT_MOUNT_AND_LOCAL_RUNTIME")

    def test_first_boot_is_only_a_setup_prompt(self):
        r = inspect_external_key_state([], "PROJECT_ALPHA", "WRITER_A", first_boot=True)
        self.assertEqual(r["decision"], "ASK_ONCE_IF_PROJECT_FIRST_BOOT")
        self.assertTrue(r["runtimeBootAllowed"])

    def test_invalid_json_is_non_blocking(self):
        r = inspect_external_key_state([b"{broken"], "PROJECT_ALPHA", "WRITER_A")
        self.assertEqual(r["decision"], "OPTIONAL_RESOURCE_CONFIG_REJECTED")
        self.assertTrue(r["runtimeBootAllowed"])

    def test_wrong_project_key_is_non_blocking(self):
        r = inspect_external_key_state([json.dumps(keys())], "PROJECT_BETA", "WRITER_A")
        self.assertEqual(r["decision"], "OPTIONAL_RESOURCE_CONFIG_REJECTED")
        self.assertTrue(r["runtimeBootAllowed"])

    def test_ambiguous_multiple_key_files_are_non_blocking(self):
        r = inspect_external_key_state([json.dumps(keys()), json.dumps(keys())], "PROJECT_ALPHA", "WRITER_A")
        self.assertEqual(r["decision"], "OPTIONAL_RESOURCE_CONFIG_AMBIGUOUS")
        self.assertTrue(r["runtimeBootAllowed"])

    def test_disabled_service_returns_without_host_action(self):
        r = build_host_request(keys(), "paper", "READ", {}, "PROJECT_ALPHA", "WRITER_A")
        self.assertEqual(r["decision"], "OPTIONAL_RESOURCE_DISABLED")
        self.assertTrue(r["runtimeBootAllowed"])
        self.assertFalse(r["actualHostActionPerformed"])

    def test_missing_host_capability_degrades_without_failure(self):
        r = build_host_request(keys(), "dropbox", "LIST_FOLDER", {}, "PROJECT_ALPHA", "WRITER_A",
                               available_host_capabilities=[])
        self.assertEqual(r["decision"], "OPTIONAL_RESOURCE_UNAVAILABLE")
        self.assertTrue(r["runtimeBootAllowed"])
        self.assertFalse(r["actualHostActionPerformed"])

    def test_host_capability_available_only_prepares_request(self):
        r = build_host_request(keys(), "dropbox", "LIST_FOLDER", {}, "PROJECT_ALPHA", "WRITER_A",
                               available_host_capabilities=["dropbox.list_folder"])
        self.assertEqual(r["decision"], "HOST_CONNECTOR_ACTION_REQUIRED")
        self.assertFalse(r["connectionVerified"])
        self.assertFalse(r["actualHostActionPerformed"])

    def test_dropbox_scope_is_project_and_runtime_specific(self):
        root = keys()["services"]["dropbox"]["runtime_folders"]["WRITER_A"]
        r = build_host_request(keys(), "dropbox", "LIST_FOLDER", {}, "PROJECT_ALPHA", "WRITER_A")
        self.assertEqual(r["payload"]["path"], root)

    def test_dropbox_scope_escape_is_rejected(self):
        with self.assertRaisesRegex(BridgeError, "DROPBOX_PATH_OUTSIDE_PROJECT_FOLDER"):
            build_host_request(keys(), "dropbox", "LIST_FOLDER",
                               {"path":"/team/other-project"}, "PROJECT_ALPHA", "WRITER_A")

    def test_dropbox_traversal_is_rejected(self):
        with self.assertRaisesRegex(BridgeError, "DROPBOX_PATH_TRAVERSAL_INVALID"):
            build_host_request(keys(), "dropbox", "UPLOAD",
                               {"destinationPath":"/team/project-alpha/writer-a/../other/file.zip"},
                               "PROJECT_ALPHA", "WRITER_A")

    def test_dropbox_upload_requires_host_approval(self):
        r = build_host_request(keys(), "dropbox", "UPLOAD",
                               {"destinationPath":"/team/project-alpha/writer-a/exports/out.zip"},
                               "PROJECT_ALPHA", "WRITER_A")
        self.assertTrue(r["writeRequested"])
        self.assertFalse(r["runtimeWriteAuthorized"])
        self.assertTrue(r["hostMustVerifyExplicitUserApproval"])
        self.assertEqual(r["hostInjectedArguments"], ["source_file"])

    def test_notion_is_pinned_to_project_root(self):
        r = build_host_request(keys(), "notion", "FETCH", {}, "PROJECT_ALPHA", "WRITER_A")
        self.assertEqual(r["payload"]["id"], "notion-root-alpha")

    def test_notion_descendant_fetch_requires_host_ancestry_check(self):
        r=build_host_request(keys(), "notion", "FETCH", {"id":"notion-child"},
                             "PROJECT_ALPHA", "WRITER_A")
        self.assertIn(
            "HOST_MUST_FETCH_TARGET_AND_VERIFY_ANCESTOR_PATH_CONTAINS_CONFIGURED_PROJECT_ROOT",
            r["hostPreconditions"])

    def test_slack_disabled_by_default(self):
        r = build_host_request(keys(), "slack", "READ", {}, "PROJECT_ALPHA", "WRITER_A")
        self.assertEqual(r["decision"], "OPTIONAL_RESOURCE_DISABLED")

    def test_slack_channel_override_is_rejected(self):
        k = keys()
        k["services"]["slack"] = {"enabled":True,"channel_id":"channel-alpha"}
        with self.assertRaisesRegex(BridgeError, "SLACK_CHANNEL_OVERRIDE_FORBIDDEN"):
            build_host_request(k, "slack", "READ", {"channel_id":"channel-beta"},
                               "PROJECT_ALPHA", "WRITER_A")

    def test_slack_send_requires_review_attestation_and_host_approval(self):
        k = keys()
        k["services"]["slack"] = {"enabled":True,"channel_id":"channel-alpha"}
        with self.assertRaisesRegex(BridgeError, "SLACK_MESSAGE_NOT_REVIEWED"):
            build_host_request(k, "slack", "SEND", {"message":"hello"},
                               "PROJECT_ALPHA", "WRITER_A")
        r = build_host_request(k, "slack", "SEND",
                               {"message":"hello","messageReviewed":True},
                               "PROJECT_ALPHA", "WRITER_A")
        self.assertTrue(r["hostMustVerifyExplicitUserApproval"])
        self.assertFalse(r["runtimeWriteAuthorized"])
        self.assertEqual(r["callerAttestation"]["basis"], "CALLER_ATTESTATION_ONLY")

    def test_credentials_are_rejected(self):
        k = keys()
        k["services"]["slack"] = {"enabled":True,"channel_id":"xoxb-1234567890123456"}
        with self.assertRaisesRegex(BridgeError, "CREDENTIAL_LIKE_VALUE_FORBIDDEN"):
            validate_project_keys(k,"PROJECT_ALPHA","WRITER_A")

    def test_host_failure_is_non_blocking_for_read(self):
        r = normalize_host_failure("dropbox","LIST_FOLDER","connector offline")
        self.assertEqual(r["decision"],"OPTIONAL_RESOURCE_UNAVAILABLE")
        self.assertTrue(r["runtimeBootAllowed"])
        self.assertEqual(r["externalWriteOutcome"],"NOT_PERFORMED")

    def test_unknown_write_outcome_never_auto_retries(self):
        r = normalize_host_failure("paper","APPLY","timeout")
        self.assertEqual(r["externalWriteOutcome"],"UNKNOWN")
        self.assertEqual(r["retryRule"],"RE_READ_BEFORE_RETRY")

    def test_prepare_from_mount_missing_file_is_non_blocking(self):
        with tempfile.TemporaryDirectory() as td:
            r=prepare_from_mount(td,"PROJECT_ALPHA","WRITER_A","dropbox","LIST_FOLDER")
        self.assertEqual(r["decision"],"OPTIONAL_RESOURCE_NOT_CONFIGURED")
        self.assertTrue(r["runtimeBootAllowed"])

    def test_prepare_from_mount_invalid_config_is_non_blocking(self):
        with tempfile.TemporaryDirectory() as td:
            Path(td,"PROJECT_EXTERNAL_KEYS.json").write_text("{broken",encoding="utf-8")
            r=prepare_from_mount(td,"PROJECT_ALPHA","WRITER_A","dropbox","LIST_FOLDER")
        self.assertEqual(r["decision"],"OPTIONAL_RESOURCE_CONFIG_REJECTED")
        self.assertTrue(r["runtimeBootAllowed"])

    def test_prepare_from_mount_valid_config_uses_project_key(self):
        with tempfile.TemporaryDirectory() as td:
            Path(td,"PROJECT_EXTERNAL_KEYS.json").write_text(json.dumps(keys()),encoding="utf-8")
            r=prepare_from_mount(td,"PROJECT_ALPHA","WRITER_A","dropbox","LIST_FOLDER")
        self.assertEqual(r["decision"],"HOST_CONNECTOR_ACTION_REQUIRED")
        self.assertEqual(r["projectId"],"PROJECT_ALPHA")
        self.assertTrue(r["runtimeBootAllowed"])

    def test_notion_search_is_pinned_to_project_root(self):
        r=build_host_request(keys(),"notion","SEARCH",{"query":"表現知識"},
                             "PROJECT_ALPHA","WRITER_A")
        self.assertEqual(r["hostCapability"],"notion.search")
        self.assertEqual(r["payload"]["page_url"],"notion-root-alpha")
        self.assertEqual(r["scopeRootPageId"],"notion-root-alpha")
        self.assertIn("SEARCH_MUST_REMAIN_SCOPED_TO_CONFIGURED_PROJECT_ROOT",
                      r["hostPreconditions"])

    def test_notion_search_rejects_scope_override(self):
        with self.assertRaisesRegex(BridgeError,"NOTION_SEARCH_FIELDS_INVALID"):
            build_host_request(keys(),"notion","SEARCH",
                               {"query":"x","page_url":"another-project"},
                               "PROJECT_ALPHA","WRITER_A")

    def test_notion_fetch_root_and_descendant_are_distinguished(self):
        root=build_host_request(keys(),"notion","FETCH",{},
                                "PROJECT_ALPHA","WRITER_A")
        self.assertEqual(root["payload"]["id"],"notion-root-alpha")
        child=build_host_request(keys(),"notion","FETCH",{"id":"notion-child-1"},
                                 "PROJECT_ALPHA","WRITER_A")
        self.assertIn(
            "HOST_MUST_FETCH_TARGET_AND_VERIFY_ANCESTOR_PATH_CONTAINS_CONFIGURED_PROJECT_ROOT",
            child["hostPreconditions"])

    def test_notion_query_is_read_only_and_requires_root_ancestry_check(self):
        r=build_host_request(keys(),"notion","QUERY",
                             {"data":{"mode":"rows","data_source_url":"collection://abc",
                                      "limit":20}},
                             "PROJECT_ALPHA","WRITER_A")
        self.assertEqual(r["hostCapability"],"notion.query_data_sources")
        self.assertFalse(r["writeRequested"])
        self.assertIn(
            "HOST_MUST_RESOLVE_EACH_DATA_SOURCE_OR_VIEW_AND_VERIFY_ANCESTRY_WITHIN_CONFIGURED_PROJECT_ROOT",
            r["hostPreconditions"])

    def test_notion_query_rejects_non_readonly_sql(self):
        with self.assertRaisesRegex(BridgeError,"NOTION_QUERY_SQL_READ_ONLY_REQUIRED"):
            build_host_request(keys(),"notion","QUERY",
                               {"data":{"mode":"sql","data_source_urls":["collection://abc"],
                                        "query":"DELETE FROM x"}},
                               "PROJECT_ALPHA","WRITER_A")

    def test_notion_create_page_is_root_scoped_and_approval_gated(self):
        r=build_host_request(keys(),"notion","CREATE_PAGE",
                             {"title":"表現知識メモ","content":"候補メモ"},
                             "PROJECT_ALPHA","WRITER_A")
        self.assertEqual(r["hostCapability"],"notion.create_pages")
        self.assertEqual(r["payload"]["parent"]["page_id"],"notion-root-alpha")
        self.assertTrue(r["writeRequested"])
        self.assertFalse(r["runtimeWriteAuthorized"])
        self.assertTrue(r["hostMustVerifyExplicitUserApproval"])

    def test_notion_update_page_is_targeted_and_approval_gated(self):
        r=build_host_request(keys(),"notion","UPDATE_PAGE",
                             {"page_id":"notion-child-1","command":"update_content",
                              "content_updates":[{"old_str":"old phrase","new_str":"new phrase"}]},
                             "PROJECT_ALPHA","WRITER_A")
        self.assertEqual(r["hostCapability"],"notion.update_page")
        self.assertTrue(r["writeRequested"])
        self.assertFalse(r["runtimeWriteAuthorized"])
        self.assertIn(
            "HOST_MUST_FETCH_TARGET_AND_VERIFY_ANCESTOR_PATH_CONTAINS_CONFIGURED_PROJECT_ROOT",
            r["hostPreconditions"])

    def test_notion_replace_content_is_not_allowed(self):
        with self.assertRaisesRegex(BridgeError,"NOTION_UPDATE_COMMAND_NOT_ALLOWED"):
            build_host_request(keys(),"notion","UPDATE_PAGE",
                               {"page_id":"notion-child-1","command":"replace_content",
                                "new_str":"replace all"},
                               "PROJECT_ALPHA","WRITER_A")

    def test_notion_missing_host_capability_degrades_nonblocking(self):
        r=build_host_request(keys(),"notion","SEARCH",{"query":"test"},
                             "PROJECT_ALPHA","WRITER_A",available_host_capabilities=[])
        self.assertEqual(r["decision"],"OPTIONAL_RESOURCE_UNAVAILABLE")
        self.assertTrue(r["runtimeBootAllowed"])
        self.assertFalse(r["actualHostActionPerformed"])

    def test_bridge_has_no_provider_sdk_or_network_imports(self):
        src=Path(__file__).resolve().parents[1]/"runtime"/"optional_resource_bridge.py"
        tree=ast.parse(src.read_text(encoding="utf-8"))
        imported=set()
        for node in ast.walk(tree):
            if isinstance(node,ast.Import):
                imported.update(x.name.split(".")[0] for x in node.names)
            elif isinstance(node,ast.ImportFrom) and node.module:
                imported.add(node.module.split(".")[0])
        self.assertTrue(imported <= {"__future__","json","re","pathlib","typing"})
        self.assertFalse(imported & {"requests","httpx","dropbox","slack_sdk","notion_client","urllib3"})

    def test_project_core_has_no_optional_bridge_import(self):
        core=Path(__file__).resolve().parents[1]/"runtime"/"kousei.py"
        self.assertNotIn("optional_resource_bridge",core.read_text(encoding="utf-8"))
        self.assertNotIn("kc_resource_entry",core.read_text(encoding="utf-8"))

if __name__ == "__main__":
    unittest.main(verbosity=2)
