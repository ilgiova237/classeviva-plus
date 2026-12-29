// Independent fingerprint of the sorted basenames from the local REA 7402 catalog.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const {createHash} = require("node:crypto");
const doc = fs.readFileSync("docs/rea/checklist-rea.md","utf8");
const rows = [...doc.matchAll(/^\| `([a-z0-9_]+)` \| ([^|]+) \| ([^|]+) \|$/gm)];
const evidence=[...doc.matchAll(/\[[^\]]+\]\(\.\.\/\.\.\/tests\/((?:web|rea|android)\/[a-z_0-9-]+\.(?:cjs|py))\)/g)];
assert.ok(evidence.length > 150);
for (const [,file] of evidence) assert.ok(fs.existsSync("tests/"+file),file);
const names = rows.map(r => r[1]).sort();
assert.equal(names.length,268);
assert.equal(new Set(names).size,268);
assert.equal(createHash("sha256").update(names.join("\n")).digest("hex"),
  "3f8a849ac4e69a6799cc81108a7cb6d8af9fdaaea8d9ae2ea1749dd95c9632f9");
const states = ["Verificato","Parziale","Mancante","Esterno"];
for (const [,name,state,reason] of rows) {
  assert.ok(states.includes(state), name);
  assert.ok(reason.trim().length > 8, name);
}
for (const state of states) {
  const count = rows.filter(r=>r[2]===state).length;
  assert.ok(doc.includes("| "+state+" | "+count+" |"),state);
}
console.log("REA 7402 · 268 riferimenti e conteggi verificati");
