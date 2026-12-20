const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const code = fs.readFileSync("app/src/main/assets/registro.js", "utf8");
const origin = "https://web.spaggiari.eu";
async function run(profile, grades, week, site = origin) {
  const calls = [];
  const window = {};
  const ok = vm.runInNewContext(code, {
    window, location: { origin: site },
    fetch: async (url, opts) => {
      calls.push([url,opts]);
      const obj = [profile, grades, week][calls.length-1];
      return { status: obj===401 ? 401 : 200, ok: obj!==null,
        headers: new Map([["content-type","application/json"]]), json: async () => obj };
    }
  });
  await new Promise(resolve => setImmediate(resolve));
  for (const [url,opts] of calls) {
    assert.ok(url.startsWith(origin+"/rest/w1/"));
    assert.equal(opts.redirect,"error");
    assert.equal(opts.mode,"same-origin");
    assert.equal(opts.method,"GET");
    assert.equal(opts.cache,"no-store");
  }
  if (!ok) { assert.equal(calls.length,0); return; }
  const value = window.__cvPlusRead.value;
  assert.ok(value);
  return {value, calls};
}
(async () => {
  await run({}, {}, {}, "https://example.org");
  for (const bad of [401,{}, {id:"../2"}]) {
    const {value,calls}=await run(bad);
    assert.equal(value.error,"login");
    assert.equal(calls.length,1);
  }
  const me = {id:"42",nome:"Demo",email:"private"};
  assert.equal((await run(me,401,{})).value.error,"login");
  assert.equal((await run(me,null,null)).value.error,"unavailable");
  assert.equal((await run(me,null,{agenda:[]})).value.grades,null);
  const {value,calls}=await run(me,{grades:[
    {evtDate:"2026-10-10", displayValue:"6+"},
    {evtDate:"2026-10-12", decimalValue:8},
    {evtDate:"2026-10-13", canceled:true}
  ]},{agenda:[{notes:"Prova"}],lessons:[]});
  assert.equal(calls.length,3);
  assert.match(calls[2][0],/students\/42\/overview\/all26\/\d{8}\/\d{8}$/);
  assert.equal(value.grades.length,2);
  assert.equal(value.grades[0][4],"8");
  assert.equal(value.grades[1][4],"6+");
  assert.equal(value.agenda[0][3],"Prova");
  assert.equal(value.lessons.length,0);
  assert.ok(!JSON.stringify(value).includes("private"));
  console.log("Registro OK");
})();
