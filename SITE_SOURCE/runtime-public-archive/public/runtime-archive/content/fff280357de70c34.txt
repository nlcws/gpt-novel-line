import fs from "node:fs";
import { classifyPublicWritingTurn } from "../PATCH/PRE_TURN_GATE_CLASSIFIER_v004.mjs";
const vectors = JSON.parse(fs.readFileSync(new URL("./test_vectors.json", import.meta.url), "utf8"));
let pass = 0;
const rows = [];
for (const v of vectors) {
  const got = classifyPublicWritingTurn(v.command, v.context ?? {});
  const ok = got.decision === v.expect;
  rows.push({ id: v.id, ok, expect: v.expect, got: got.decision, reason: got.reason });
  if (ok) pass++;
}
console.log(JSON.stringify({ total: vectors.length, pass, fail: vectors.length - pass, rows }, null, 2));
if (pass !== vectors.length) process.exit(1);
