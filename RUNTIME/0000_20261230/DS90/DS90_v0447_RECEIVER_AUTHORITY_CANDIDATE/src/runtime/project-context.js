import { validateKnowledgeBootstrap } from "../knowledgeBootstrap.js";
import { operationNeedsProjectKnowledge } from "../skills/pkdbRead.js";

const issue = (code, path, message) => ({ code, path, message, decision: "STOP", nonOverrideable: true });

export function validateProjectContextForOperation(operation, request) {
  const required = operation === "PROJECT_SEARCH" || operationNeedsProjectKnowledge(operation, request);
  if (!required) return { required: false, issues: [] };
  if (request?.externalContext?.present !== true) {
    return { required: true, issues: [issue("PROJECT_CONTEXT_REQUIRED", "externalContext.present", "この操作には実体確認済みのProject contextが必要です。CONNECTED表示から推定してはいけません。")] };
  }
  if (request?.externalContext?.conflict === true) {
    return { required: true, issues: [issue("PROJECT_CONTEXT_CONFLICT", "externalContext", "Project context evidence conflicts; resolve the Project context for this operation")] };
  }
  return { required: true, issues: validateKnowledgeBootstrap(request).issues };
}
