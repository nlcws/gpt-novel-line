import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("PW90 case preserves the declared authority and separates shell integrity from execution", async () => {
  const record = JSON.parse(await readFile(new URL("../public/articles/pw90-skill-chain.json", import.meta.url), "utf8"));
  assert.equal(record.skills.length, 13);
  assert.equal(record.verificationScope.boundCoreIncluded, false);
  assert.equal(record.verificationScope.runtimeExecuted, false);
  assert.deepEqual(record.skills.filter(s => s.AUTHORITY_MAP.can_generate_body).map(s => s.SKILL_ID.logical_skill_id), ["S04_FULLBURN_BODY_WRITE_21C", "S05_EXTERNAL_SECOND_DRAFT"]);
  assert.deepEqual(record.skills.filter(s => s.AUTHORITY_MAP.can_declare_success).map(s => s.SKILL_ID.logical_skill_id), ["S08_FULL_CONVERGENCE_SWEEP"]);
  assert.equal(record.skills.find(s => s.SKILL_ID.logical_skill_id === "S06_LIGHTWEIGHT_WRITE").SKILL_ID.status, "BLOCKED_UNRESOLVED");
  const { default: worker } = await import("../dist/server/index.js");
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const fetchHtml = async path => {
    const response = await worker.fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), env, ctx);
    assert.equal(response.status, 200, path);
    return response.text();
  };
  const html = await fetchHtml("/articles/skill-chain/pw90");
  assert.match(html, /13のSkillシェル/);
  assert.match(html, /本体未同梱のため未確認/);
  assert.match(html, /今回未実施/);
  assert.match(html, /BLOCKED_UNRESOLVED/);
  assert.match(html, /pw90-skill-chain.json/);
  for (const path of ["/articles", "/articles/skill-chain"]) assert.ok((await fetchHtml(path)).includes("/articles/skill-chain/pw90"));
});
