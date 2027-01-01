import unittest, hashlib
from runtime.kousei_external_resources import (
    validate_keys, build_host_request, inspect_shelves, prepare_notice, verify_notion_scope,
    inspect_external_key_state, build_initial_key_candidate, ResourceError
)

def keys():
    return {
        "schema_version": "PROJECT_EXTERNAL_KEYS_v002",
        "project_id": "KOUSEI_PROJECT",
        "services": {
            "dropbox": {"enabled": True, "runtime_folders": {"KOUSEI_KOUBOU": "ns:12345//Projects/KOUSEI"}},
            "paper": {"enabled": True, "document_id": "id:paper-kousei-test"},
            "notion": {"enabled": False, "page_id": None},
            "slack": {"enabled": True, "channel_id": "C_TEST_KOUSEI_01"},
        }
    }

class ExternalResourceTests(unittest.TestCase):
    def test_actual_project_key_candidate_validates(self):
        self.assertEqual(validate_keys(keys())["project_id"], "KOUSEI_PROJECT")

    def test_wrong_project_rejected(self):
        with self.assertRaises(ResourceError):
            validate_keys(keys(), "PARADICE_PROJECT")

    def test_dropbox_requires_kousei_folder(self):
        k=keys(); k["services"]["dropbox"]["runtime_folders"]={}
        with self.assertRaises(ResourceError): validate_keys(k)

    def test_disabled_service_must_have_null_locator(self):
        k=keys(); k["services"]["paper"]={"enabled":False,"document_id":"id:still-here"}
        with self.assertRaises(ResourceError): validate_keys(k)

    def test_credential_like_locator_rejected(self):
        k=keys(); k["services"]["paper"]["document_id"]="https://example.invalid?token=secret"
        with self.assertRaises(ResourceError): validate_keys(k)

    def test_paper_read_request_is_host_only(self):
        r=build_host_request(keys(),"paper","READ")
        self.assertEqual(r["hostCapability"],"paper.read_document")
        self.assertFalse(r["actualHostActionPerformed"])
        self.assertFalse(r["connectionVerified"])
        self.assertFalse(r["writeRequested"])

    def test_write_requires_host_approval(self):
        r=build_host_request(keys(),"paper","UPDATE",{"updateLines":[]})
        self.assertTrue(r["writeRequested"])
        self.assertTrue(r["hostMustVerifyExplicitUserApproval"])
        self.assertFalse(r["runtimeWriteAuthorized"])

    def test_unsupported_delete_is_rejected(self):
        with self.assertRaises(ResourceError): build_host_request(keys(),"paper","DELETE")

    def test_disabled_optional_service_does_not_stop_boot(self):
        k=keys(); k["services"]["slack"]={"enabled":False,"channel_id":None}
        r=build_host_request(k,"slack","READ")
        self.assertEqual(r["decision"],"OPTIONAL_RESOURCE_DISABLED")
        self.assertTrue(r["runtimeBootAllowed"])

    def test_notion_root_and_child_scope(self):
        root="notion-root-kousei-test"
        self.assertEqual(verify_notion_scope(root,root,None)["state"],"ROOT_PAGE")
        self.assertEqual(verify_notion_scope(root,"child",None)["state"],"SCOPE_UNVERIFIED")
        self.assertEqual(verify_notion_scope(root,"child",["home",root])["state"],"VERIFIED")
        self.assertEqual(verify_notion_scope(root,"other",["home"])["state"],"SCOPE_MISMATCH")

    def test_shelf_match_at_read(self):
        a={"KC.zip":hashlib.sha256(b"a").hexdigest()}
        r=inspect_shelves("KOUSEI_PROJECT",a,lambda:("KOUSEI_PROJECT",[("KC.zip",b"a")]))
        self.assertEqual(r["state"],"MATCH_AT_READ")
        self.assertFalse(r["hostCertified"])

    def test_shelf_changed(self):
        a={"KC.zip":hashlib.sha256(b"a").hexdigest()}
        r=inspect_shelves("KOUSEI_PROJECT",a,lambda:("KOUSEI_PROJECT",[("KC.zip",b"b")]))
        self.assertEqual(r["state"],"DIFFERENT")

    def test_shelf_scope_mismatch(self):
        a={"KC.zip":hashlib.sha256(b"a").hexdigest()}
        r=inspect_shelves("KOUSEI_PROJECT",a,lambda:("KOUSEI_PROJECT",[("KC2.zip",b"a")]))
        self.assertEqual(r["state"],"SCOPE_MISMATCH")

    def test_shelf_unknown_without_host_reader(self):
        r=inspect_shelves("KOUSEI_PROJECT",{},None)
        self.assertEqual(r["state"],"UNKNOWN")

    def test_notice_holds_on_filename_scope_change(self):
        before={"021_KG_v010.zip":"a","028_KH_v009.zip":"b"}
        after={"021_KG_v011.zip":"c","028_KH_v010.zip":"d"}
        r=prepare_notice("KOUSEI_PROJECT","KOUSEI_KOUBOU",before,after)
        self.assertEqual(r["state"],"NOTICE_HOLD_SCOPE_CHANGE")
        self.assertFalse(r["externalWritePerformed"])

    def test_notice_draft_for_same_scope_hash_change(self):
        before={"021_KG.zip":"a","028_KH.zip":"b"}
        after={"021_KG.zip":"c","028_KH.zip":"b"}
        r=prepare_notice("KOUSEI_PROJECT","KOUSEI_KOUBOU",before,after)
        self.assertEqual(r["state"],"NOTICE_DRAFT")
        self.assertTrue(r["hostExplicitApprovalRequired"])

    def test_no_notice_for_same_inventory(self):
        a={"KC.zip":"a"}
        self.assertEqual(prepare_notice("KOUSEI_PROJECT","KOUSEI_KOUBOU",a,a)["state"],"NO_CHANGE")


    def test_notion_not_configured_until_project_root_is_designated(self):
        r=build_host_request(keys(),"notion","READ")
        self.assertEqual(r["decision"],"OPTIONAL_RESOURCE_DISABLED")
        self.assertTrue(r["runtimeBootAllowed"])


    def test_first_boot_without_keys_asks_once(self):
        r=inspect_external_key_state([], first_boot=True)
        self.assertEqual(r["state"],"ASK_ONCE_IF_PROJECT_FIRST_BOOT")

    def test_no_key_outside_first_boot_does_not_ask(self):
        r=inspect_external_key_state([], first_boot=False)
        self.assertEqual(r["state"],"DISABLED_NO_FILE")

    def test_existing_valid_key_is_configured(self):
        import json
        r=inspect_external_key_state([json.dumps(keys())], first_boot=True)
        self.assertEqual(r["state"],"CONFIGURED")

    def test_multiple_key_files_are_ambiguous(self):
        import json
        raw=json.dumps(keys())
        self.assertEqual(inspect_external_key_state([raw,raw],True)["state"],"AMBIGUOUS_EXTERNAL_KEYS")

    def test_initial_candidate_requires_explicit_all_services(self):
        import json
        answers=keys()["services"]
        r=build_initial_key_candidate("KOUSEI_PROJECT",answers,[],True)
        self.assertEqual(r["state"],"CANDIDATE_USER_MUST_MOUNT")
        self.assertFalse(r["connectionVerified"])
        self.assertFalse(r["externalWritePerformed"])
        self.assertEqual(json.loads(r["candidate"])["project_id"],"KOUSEI_PROJECT")

    def test_initial_candidate_does_not_overwrite_existing(self):
        import json
        r=build_initial_key_candidate("KOUSEI_PROJECT",keys()["services"],[json.dumps(keys())],True)
        self.assertIsNone(r["candidate"])
        self.assertEqual(r["answerStatus"],"NOT_APPLIED_EXISTING_OR_NOT_FIRST_BOOT")

    def test_initial_candidate_rejects_incomplete_answers(self):
        r=build_initial_key_candidate("KOUSEI_PROJECT",{"paper":{"enabled":True,"document_id":"id:x"}},[],True)
        self.assertEqual(r["answerStatus"],"INVALID_ANSWERS_EXTERNAL_ONLY")


    def test_dropbox_fetch_is_scoped_to_project_folder(self):
        path="ns:12345//Projects/KOUSEI/notes/design.md"
        r=build_host_request(keys(),"dropbox","FETCH",{"filePath":path})
        self.assertEqual(r["hostCapability"],"dropbox.fetch")
        self.assertEqual(r["payload"]["id"],path)

    def test_dropbox_fetch_outside_project_folder_rejected(self):
        with self.assertRaises(ResourceError):
            build_host_request(keys(),"dropbox","FETCH",{"filePath":"ns:12345//Projects/OTHER/notes.md"})

    def test_dropbox_search_is_scoped_to_project_folder(self):
        r=build_host_request(keys(),"dropbox","SEARCH",{"query":"runtime"})
        self.assertEqual(r["payload"]["path"],"ns:12345//Projects/KOUSEI")

    def test_dropbox_metadata_is_scoped_to_project_folder(self):
        path="ns:12345//Projects/KOUSEI/notes/design.md"
        r=build_host_request(keys(),"dropbox","METADATA",{"filePath":path})
        self.assertEqual(r["hostCapability"],"dropbox.get_file_metadata")
        self.assertEqual(r["payload"]["path_or_file_id"],path)

    def test_dropbox_list_folder_is_project_scoped(self):
        root="ns:12345//Projects/KOUSEI"
        r=build_host_request(keys(),"dropbox","LIST_FOLDER",{"recursive":False,"max_results":50})
        self.assertEqual(r["payload"]["path"],root)
        self.assertFalse(r["writeRequested"])

    def test_dropbox_list_folder_rejects_scope_escape(self):
        with self.assertRaises(ResourceError):
            build_host_request(keys(),"dropbox","LIST_FOLDER",
                {"path":"ns:12345//Projects/OTHER","recursive":False})

    def test_dropbox_search_rejects_scope_override(self):
        with self.assertRaises(ResourceError):
            build_host_request(keys(),"dropbox","SEARCH",
                {"query":"runtime","path":"ns:12345//Projects/OTHER"})

    def test_dropbox_fetch_maps_exact_host_argument(self):
        path="ns:12345//Projects/KOUSEI/notes/design.md"
        r=build_host_request(keys(),"dropbox","FETCH",{"filePath":path})
        self.assertEqual(r["payload"],{"id":path})

    def test_dropbox_upload_is_project_scoped_and_approval_gated(self):
        path="ns:12345//Projects/KOUSEI/exports/pack.zip"
        r=build_host_request(keys(),"dropbox","UPLOAD",{"destinationPath":path})
        self.assertEqual(r["hostCapability"],"dropbox.upload_file")
        self.assertEqual(r["payload"],{"destination_path":path})
        self.assertEqual(r["hostInjectedArguments"],["source_file"])
        self.assertIn("DESTINATION_PARENT_MUST_EXIST",r["hostPreconditions"])
        self.assertTrue(r["writeRequested"])
        self.assertTrue(r["hostMustVerifyExplicitUserApproval"])
        self.assertFalse(r["runtimeWriteAuthorized"])
        self.assertFalse(r["actualHostActionPerformed"])

    def test_dropbox_upload_rejects_traversal(self):
        with self.assertRaises(ResourceError):
            build_host_request(keys(),"dropbox","UPLOAD",
                {"destinationPath":"ns:12345//Projects/KOUSEI/../PARA/file.zip"})

    def test_dropbox_upload_rejects_project_root(self):
        with self.assertRaises(ResourceError):
            build_host_request(keys(),"dropbox","UPLOAD",
                {"destinationPath":"ns:12345//Projects/KOUSEI"})

    def test_slack_read_binds_configured_channel(self):
        r=build_host_request(keys(),"slack","READ",{"limit":20,"response_format":"concise"})
        self.assertEqual(r["hostCapability"],"slack.read_channel")
        self.assertEqual(r["payload"]["channel_id"],"C_TEST_KOUSEI_01")
        self.assertFalse(r["writeRequested"])

    def test_slack_channel_override_rejected(self):
        with self.assertRaises(ResourceError):
            build_host_request(keys(),"slack","READ",{"channel_id":"COTHER12345"})

    def test_slack_draft_is_not_a_public_send(self):
        r=build_host_request(keys(),"slack","DRAFT",{"message":"確認用の下書き"})
        self.assertEqual(r["hostCapability"],"slack.send_message_draft")
        self.assertEqual(r["payload"]["channel_id"],"C_TEST_KOUSEI_01")
        self.assertTrue(r["writeRequested"])
        self.assertTrue(r["hostMustVerifyExplicitUserApproval"])
        self.assertFalse(r["actualHostActionPerformed"])

    def test_slack_send_requires_review_attestation(self):
        with self.assertRaises(ResourceError):
            build_host_request(keys(),"slack","SEND",{"message":"送信文"})

    def test_slack_send_requires_host_approval_even_after_review(self):
        r=build_host_request(keys(),"slack","SEND",
            {"message":"確認済みの送信文","messageReviewed":True})
        self.assertEqual(r["hostCapability"],"slack.send_message")
        self.assertEqual(r["payload"]["channel_id"],"C_TEST_KOUSEI_01")
        self.assertNotIn("messageReviewed",r["payload"])
        self.assertEqual(r["callerAttestation"]["basis"],"CALLER_ATTESTATION_ONLY")
        self.assertTrue(r["hostMustVerifyExplicitUserApproval"])
        self.assertFalse(r["runtimeWriteAuthorized"])

    def test_slack_message_length_is_limited(self):
        with self.assertRaises(ResourceError):
            build_host_request(keys(),"slack","DRAFT",{"message":"x"*5001})

    def test_slack_thread_timestamp_is_validated(self):
        with self.assertRaises(ResourceError):
            build_host_request(keys(),"slack","DRAFT",
                {"message":"返信案","thread_ts":"not-a-ts"})

if __name__ == "__main__":
    unittest.main(verbosity=2)
