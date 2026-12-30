const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const code = fs.readFileSync("app/src/main/assets/js/registro.js", "utf8");
const origin = "https://web.spaggiari.eu";
async function run(profile, grades, week, site = origin, more = [], retryStatus, retryAfter = false, options = {}) {
  const calls = [];
  const window = {};
  const ok = vm.runInNewContext(code.replace("__MONTH__", options.month || "__MONTH__").replace("__SECTION__",options.scope||""), {
    Date: options.date || Date,
    window,
    AbortController, clearTimeout,
    setTimeout: (callback,ms) => ms === 750 || options.fastTimeout ? queueMicrotask(callback) : setTimeout(callback,ms),
    location: { origin: site },
    fetch: async (url, opts) => {
      calls.push([url, opts]);
      if (options.other && url.includes("overview/all26") && calls.length > 3)
        return {ok:true,status:200,headers:new Map([["content-type","application/json"]]),json:async()=>options.other};
      if (options.fastTimeout && url.endsWith("/grades26"))
        return new Promise((resolve,reject) => opts.signal.addEventListener("abort",()=>reject(opts.signal.reason)));
      const obj = calls.length > 15 ? (retryStatus ?? grades) : [profile, grades, week, ...more][calls.length - 1];
      if (obj === "reset") throw new TypeError("disconnected");
      if (obj === "timeout") throw new DOMException("Test timeout","AbortError");
      return {
        status: typeof obj === "number" ? obj : 200,
        ok: obj !== null && typeof obj !== "number",
        headers: new Map([["content-type", "application/json"], ...(retryAfter ? [["retry-after", "30"]] : [])]),
        json: async () => obj === "truncated" ? JSON.parse("{") : obj,
      };
    },
  });
  await new Promise((resolve) => setImmediate(resolve));
  for (const [url, opts] of calls) {
    assert.ok(url.startsWith(origin + "/rest/w1/"));
    assert.equal(opts.redirect, "error");
    assert.equal(opts.mode, "same-origin");
    assert.equal(
      opts.method,
      url.endsWith("/students/" + profile?.id + "/documents") ? "POST" : "GET",
    );
    assert.equal(opts.cache, "no-store");
  }
  if (!ok) {
    assert.equal(calls.length, 0);
    return;
  }
  const value = window.__cvPlusRead.value;
  assert.ok(value);
  return { value, calls };
}
(async () => {
  await run({}, {}, {}, "https://example.org");
  for (const bad of [401, {}, { id: "../2" }]) {
    const { value, calls } = await run(bad);
    assert.equal(value.error, "login");
    assert.equal(calls.length, 1);
  }
  const me = { id: "42", nome: "Demo", email: "private" };
  assert.equal((await run(me, 401, {})).value.error, "login");
  assert.equal((await run(me, null, null)).value.error, "unavailable");
  assert.equal((await run(me, null, { agenda: [] })).value.grades, null);
  const { value, calls } = await run(
    me,
    {
      grades: [
        { evtDate: "2026-10-10", displayValue: "6+" },
        { evtDate: "2026-10-12", decimalValue: 8 },
        { evtDate: "2026-10-13", canceled: true },
      ],
    },
    { agenda: [{ notes: "Prova" }], lessons: [] },
  );
  assert.equal(calls.length, 15);
  assert.match(calls[2][0], /students\/42\/overview\/all26\/\d{8}\/\d{8}$/);
  assert.equal(value.grades.length, 2);
  assert.equal(value.grades[0][4], "8");
  assert.equal(value.grades[1][4], "6+");
  assert.equal(value.agenda[0][3], "Prova");
  assert.equal(value.lessons.length, 0);
  assert.ok(!JSON.stringify(value).includes("private"));
  const extra = await run(
    me,
    {
      grades: [
        { decimalValue: 9, noAverage: true },
        { decimalValue: 7, weightFactor: 50 },
      ],
    },
    {},
    origin,
    [
      { events: [{ evtCode: "ABU0", isJustified: true },{evtCode:"ABA0",isJustified:false,webJustifStatusDesc:"Respinta"}] },
      { items: [{ homeworkDesc: "Analisi" }] },
      {
        items: [
          {
            cntTitle: "Incontro", cntCategory:"Ministeriale",
            pubId: 6,
            evtCode: "CF",
            attachments: [
              { attachNum: 1, fileName: "file.pdf" },
              { attachNum: "../bad" },
            ],
          },
        ],
      },
      { communications: [{ title: "Avviso" }] },
      {
        functions: {
          valutazioni: {
            options: {
              "opt:votiHideAverage": false,
              "opt:votiWeightEnab": true,
            },
          },
        },
      },
      {
        didacticts: [
          { folders: [{ contents: [{ contentId: 1, contentName: "Testo" }] }] },
        ],
      },
      { NTCL: [{ ntText: "Nota" }] },
      { schoolReports: [{ title: "Pagella" }] },
      { teachers: [{ teacherName: "Docente" }] },
      { talks: [{ frameDate: "2026-10-10" }] },
      {
        items: [
          { evtDesc: "Gita", payPlan: [{ amountDue: 42, payKey: "segreto" }] },
        ],
      },
      { overallTalks: [{date:"2026-11-01",description:"Consiglio"}] },
    ],
  );
  assert.equal(extra.value.materials[0][1], "Testo");
  assert.equal(extra.value.notes[0][3], "Nota");
  assert.equal(extra.value.board[0][9],true);
  assert.equal(extra.value.reports[0][4],"report");
  assert.equal(extra.value.reports[0][1], "Pagella");
  assert.equal(extra.value.teachers[0][1], "Docente");
  assert.equal(extra.value.talks[0][0], "2026-10-10");
  assert.equal(extra.value.talks[0][4],"Individuale");
  assert.equal(extra.value.talks[1][4],"Generale");
  assert.equal(extra.value.payments[0][3], "42,00 €");
  assert.equal(extra.value.payments[0][4], "42,00 €");
  assert.equal(extra.value.payments[0][5], "");
  assert.equal(extra.value.payments[0][6], false);
  assert.equal(extra.value.board[0][4].length, 1);
  assert.ok(!JSON.stringify(extra.value).includes("segreto"));
  assert.match(extra.value.absences[1][2], /Rifiutata/);
  assert.equal(extra.value.absences[0][1], "Uscita anticipata");
  assert.equal(extra.value.grades[0][7], null);
  assert.equal(extra.value.grades[1][8], 50);
  assert.equal(extra.value.homework[0][3], "Analisi");
  assert.equal(extra.value.board[0][1], "Incontro");
  assert.equal(extra.value.messages[0][1], "Avviso");
  assert.equal(extra.value.averages, true);
  assert.equal(value.averages, false);
  assert.equal(
    (await run(me, 503, { agenda: [] })).value.interrupted[0],
    "grades",
  );
  assert.equal(
    (await run(me, 403, { agenda: [] })).value.interrupted.length,
    0,
  );
  const recovered = await run(me, 503, { agenda: [] }, origin, [], { grades: [] });
  assert.equal(recovered.calls.length, 16);
  assert.equal(recovered.calls[15][0], recovered.calls[1][0]);
  assert.equal(recovered.value.interrupted.length, 0);
  assert.ok(Array.isArray(recovered.value.grades));
  for (const status of [403, 429, 401, 500])
    assert.equal((await run(me, status, {agenda: []})).calls.length, 15);
  assert.equal((await run(me, 502, {agenda: []})).calls.length, 16);
  assert.equal((await run(me, 503, {agenda: []}, origin, [], undefined, true)).calls.length, 15);
  const busy = await run(me, 503, {agenda: []}, origin, Array(12).fill(503));
  assert.equal(busy.calls.length, 18);
  assert.ok(busy.calls.slice(15).every(([, options]) => options.method === "GET"));
  const talksDown = Array(12).fill(null);
  talksDown[9] = talksDown[11] = 503;
  const outage = await run(me, {grades:[]}, {agenda:[]}, origin, talksDown, 503);
  assert.ok(outage.value.interrupted.includes("talks"));
  talksDown[11] = 403;
  const denied = await run(me, {grades:[]}, {agenda:[]}, origin, talksDown, 503);
  assert.ok(!denied.value.interrupted.includes("talks"));
  // A failure in the identity check must stop all student reads.
  for (const [status, error] of [[401,"login"], [403,"denied"], [503,"network"]]) {
    const stopped = await run(status, {grades: []}, {agenda: []});
    assert.equal(stopped.value.error, error);
    assert.equal(stopped.calls.length, 1);
  }
  const midRead = await run(me, {grades: [{displayValue:"9"}]}, 401);
  assert.equal(midRead.value.error, "login");
  assert.equal(midRead.value.grades, undefined);
  const other = await run({...me, id:"43"}, {grades:[]}, {agenda:[]});
  assert.ok(other.value.identity && value.identity);
  assert.notEqual(other.value.identity, value.identity);
  assert.ok(other.calls.some(([url]) => url.includes("/students/43/")));
  assert.ok(!other.calls.some(([url]) => url.includes("/students/42/")));
  const truncated = await run(me, "truncated", {agenda:[]});
  assert.ok(truncated.value.interrupted.includes("grades"));
  assert.equal(truncated.value.agenda.length,0);
  const delayed = await run(me, "timeout", {agenda:[{notes:"Disponibile"}]});
  assert.equal(delayed.value.agenda[0][3], "Disponibile");
  assert.ok(delayed.value.interrupted.includes("grades"));
  const overview = {agenda:[], homeworks:[{homeworkDesc:"Solo riepilogo"}]};
  const fallback = await run(me, {}, overview, origin, [null, "timeout"]);
  assert.equal(fallback.value.homework[0][3], "Solo riepilogo");
  assert.ok(fallback.value.partial.includes("homework"));
  const forbidden = await run(me, {}, overview, origin, [null,403]);
  assert.equal(forbidden.value.homework,null);
  const empty = await run(me, {}, overview, origin, [null,{items:[]}]);
  assert.equal(empty.value.homework.length,0);
  assert.ok(!empty.value.partial.includes("homework"));
  const timed = await run(me, {}, {agenda:[]}, origin, [], undefined, false, {fastTimeout:true});
  assert.ok(timed.calls[1][1].signal.aborted);
  assert.ok(timed.value.interrupted.includes("grades"));
  assert.equal(timed.value.agenda.length,0);
  class January extends Date {
    constructor(...args) { super(...(args.length ? args : [2027,0,1,12])); }
  }
  const boundary = await run(me, {}, {lessons:[]}, origin, [], undefined, false,{date:January});
  assert.ok(boundary.calls[2][0].endsWith("/20261229/20270131"));
  const otherMonth = await run(me, {}, 500, origin, [], undefined, false, {
    month:"202611",date:January,other:{agenda:[{notes:"Oggi"}],lessons:[]}
  });
  assert.equal(otherMonth.value.agenda[0][3],"Oggi");
  assert.ok(otherMonth.value.partial.includes("agenda"));
  assert.ok(otherMonth.calls.some(([url]) => url.endsWith("/20261229/20270107")));
  const scoped=(scope,first,extra)=>run(me,first,extra,origin,[],undefined,false,{scope,date:January,month:"202701"});
  const range=await scoped("range",{agenda:[{evtDatetimeBegin:"2026-12-24",notes:"Evento"}]});
  assert.equal(range.calls.length,2);
  assert.ok(range.calls[1][0].endsWith("/20261201/20270228"));
  assert.equal(range.value.agenda[0][3],"Evento");
  const report=await scoped("reports",{schoolReports:[{title:"Finale",outcomeDesc:"Ammesso",subjects:[{subjectDesc:"Storia",grade:8}]}]});
  assert.equal(report.calls.length,2);
  assert.equal(report.value.reports[0][6][0][1],"8");
  const mixed=await scoped("talks",{talks:[{booked:"1",availableSeats:"0"}]},{overallTalks:[{booked:true,cancelled:"true",availableSeats:"-1"}]});
  assert.ok(mixed.value.talks.some(r=>r[5]==="Annullato"&&r[6]===null));
  assert.ok(mixed.value.talks.some(r=>r[5]==="Prenotato"&&r[6]===0));
  const talks=await scoped("talks",{talks:[{booked:true,availableSeats:0}]},{overallTalks:[{cancelled:true}]});
  assert.equal(talks.calls.length,3);
  assert.equal(talks.value.talks[0][5],"Prenotato");
  assert.equal(talks.value.talks[0][6],0);
  assert.equal(talks.value.talks[1][5],"Annullato");
  const abs=await scoped("absences",{events:[{isJustified:false,webJustifStatus:99}]});
  assert.equal(abs.value.absences[0][2],"Da verificare");
  assert.equal((await scoped("absences",403)).value.error,"denied");
  const gradeTile=await scoped("grades",{grades:[]},{functions:{valutazioni:{options:{"opt:votiHideAverage":false}}}});
  assert.equal(gradeTile.calls.length,3);
  assert.equal(gradeTile.value.averages,true);
  const states=await scoped("absences",{events:[
    {isJustified:"false",webJustifStatusDesc:"Rifiutata"},
    {isJustified:"0",webJustifStatus:1,webJustifStatusDesc:"Accettata"},
    {isJustified:0,webJustifStatusDesc:"Inviata"},
    {isJustified:"0",webJustifStatus:0}
  ]});
  assert.equal(states.value.absences.map(r=>r[2]).join("|"),"Rifiutata|Giustificato|In attesa|Da giustificare");
  const reset=await run(me,"reset",{agenda:[]},origin,[],{grades:[]});
  assert.equal(reset.calls.length,16);
  assert.match(reset.value.fetchedAt.grades,/^\d\d\/\d\d\/\d{4} \d\d:\d\d$/);
  assert.equal(delayed.value.fetchedAt.grades,undefined);
  assert.ok(delayed.value.fetchedAt.agenda);
  const limited=await run(me,503,429,origin,[],{grades:[]});
  assert.equal(limited.calls.length,15);
  assert.ok(midRead.calls[1][1].signal.aborted);
  const post=await scoped("reports","reset");
  assert.equal(post.calls.length,2);
  assert.equal(post.value.error,"network");
  console.log("Registro OK");
})();
