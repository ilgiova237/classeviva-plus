// Executed only on the portal after an explicit request. No DOM or cookie access.
(() => {
  if (location.origin !== "https://web.spaggiari.eu") return false;
  const active=new Set();
  const result={cancel:()=>{for(const ctrl of active)ctrl.abort();}};
  if(typeof window.__cvPlusRead?.cancel==="function")window.__cvPlusRead.cancel();
  window.__cvPlusRead = result;
  let retryBudget = 3;
  let expired = false, throttled=false;
  async function repeat(path){
    if(expired||throttled||retryBudget<=0||window.__cvPlusRead!==result)throw "network";
    retryBudget--;
    await new Promise(resolve=>setTimeout(resolve,750));
    if(expired||throttled||window.__cvPlusRead!==result)throw "network";
    return read(path);
  }
  // Bound each section separately, including JSON download. Leave time for
  // a single transient retry within the foreground reader's 20 s deadline.
  const read = async (path, retry = false) => {
    if(window.__cvPlusRead!==result||expired)throw "network";
    const controller = new AbortController();
    active.add(controller);
    const timer = setTimeout(() => controller.abort(), 5500);
    try {
      return await request(path, retry, controller.signal);
    } catch(error){
      if(retry && error?.name==="TypeError" && !controller.signal.aborted)return repeat(path);
      throw error;
    } finally {
      active.delete(controller);
      clearTimeout(timer);
    }
  };
  const request = async (path, retry, signal) => {
    const response = await fetch("https://web.spaggiari.eu/rest/w1/" + path, {
      // The document index requires an empty POST. Never mark a document as read.
      method: /^students\/\d+\/documents$/.test(path) ? "POST" : "GET",
      signal,
      credentials: "same-origin",
      mode: "same-origin",
      cache: "no-store",
      redirect: "error",
      referrerPolicy: "no-referrer",
    });
    if (response.status === 401) {
      expired = true;
      result.cancel();
      throw "login";
    }
    if(response.status===429)throttled=true;
    // Retry a bounded number of transient section failures, never a POST.
    if (retry && retryBudget > 0 && !expired &&
        [502, 503, 504].includes(response.status) &&
        !response.headers.has("retry-after")) {
      return repeat(path);
    }
    if (response.status === 403) throw "denied";
    if (!response.ok)
      throw response.status >= 500 || response.status === 429
        ? "network"
        : "unavailable";
    if (!(response.headers.get("content-type") || "").includes("json"))
      throw "format";
    return response.json();
  };
  const clean = (v) =>
    ["string", "number"].includes(typeof v)
      ? String(v).trim().slice(0, 2000)
      : "";
  const join = (...values) => values.map(clean).filter(Boolean).join(" · ");
  const rows = (items, mapper, reverse = false) => {
    if (!Array.isArray(items)) return null;
    return items
      .filter((x) => x && !x.canceled)
      .map(mapper)
      .sort((a, b) => (reverse ? -1 : 1) * a[0].localeCompare(b[0]));
  };
  async function load() {
    const user = await read("misc/whoami");
    if (!user || !/^\d{1,14}$/.test(String(user.id))) throw "login";
    const root = "students/" + user.id + "/";
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = (d) =>
      d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    const current = stamp(now).slice(0, 6);
    const requested = "__MONTH__";
    const month = /^[0-9]{6}$/.test(requested) ? requested : current;
    const end = new Date(+month.slice(0, 4), +month.slice(4), 0);
    const from = new Date(now);
    from.setDate(now.getDate() - 3);
    const start = month === current && stamp(from) < month + "01" ? stamp(from) : month + "01";
    const through = new Date(now);
    through.setDate(now.getDate() + 6);
    const until = month === current && through > end ? through : end;
    const requestScope = "__SECTION__";
    const targets={grades:["grades","config"],talks:["personalTalks","generalTalks"],
      range:["agenda"],agenda:["agenda","today"],lessons:["lessons","today"]};
    const scope=requestScope.startsWith("__")?"":requestScope;
    const include=targets[scope]||[scope];
    const rangeStart=new Date(+month.slice(0,4), +month.slice(4)-2,1);
    const rangeEnd=new Date(+month.slice(0,4), +month.slice(4)+1,0);
    const interrupted = [];
    const partial = [];
    const denied = new Set();
    const optional = async (path, ...keys) => {
      if(scope && !keys.some(key=>include.includes(key)) && !(keys.length===0 && include.includes("config")))return null;
      try {
        return await read(path, keys.length > 0 && !keys.includes("reports"));
      } catch (e) {
        if (e === "login") throw e;
        if (e === "denied") keys.forEach(key => denied.add(key));
        if (e === "network" || e === "format" || e?.name === "TypeError" || e?.name === "AbortError" || e?.name === "SyntaxError")
          interrupted.push(...keys);
        return null;
      }
    };
    const parent = "parents/" + user.id + "/";
    const [
      grades,
      week,
      attendance,
      work,
      board,
      messages,
      config,
      upcoming,
      materials,
      notes,
      docs,
      teachers,
      talks,
      payments,
      meetings,
    ] = await Promise.all([
      optional(root + "grades26", "grades"),
      optional(
        root + "overview/all26/" + (scope==="range"?stamp(rangeStart):start) + "/" + stamp(scope==="range"?rangeEnd:until),
        "agenda",
        "lessons",
      ),
      optional(root + "absences/details/", "absences"),
      optional(root + "homeworks/index", "homework"),
      optional(root + "noticeboard", "board"),
      optional("noticeboarduser/" + user.id + "/communications", "messages"),
      optional(root + "_functions"),
      month === current
        ? null
        : optional(
            root + "overview/all26/" + stamp(from) + "/" + stamp(through),
            "today",
          ),
      optional(root + "didactics", "materials"),
      optional(root + "notes/all/", "notes"),
      optional(root + "documents", "reports"),
      optional(parent + "talks/teachers", "teachers"),
      optional(parent + "talks/mytalks", "personalTalks"),
      optional(parent + "pagoonline/payments", "payments"),
      optional(parent + "overalltalks/list", "generalTalks"),
    ]);
    // Keep Oggi populated when Agenda is browsing a different month.
    function combined(key, field) {
      const monthRows = week?.[key],
        recent = upcoming?.[key];
      if (scope==="range" || month === current || denied.has(key)) return monthRows;
      if (!Array.isArray(monthRows)) {
        if (Array.isArray(recent)) {
          partial.push(key);
          return recent;
        }
        return null;
      }
      if (!Array.isArray(recent)) {
        partial.push(key);
        return monthRows;
      }
      return monthRows.concat(
        recent.filter(
          (row) =>
            row && clean(row[field]).slice(0, 7).replace("-", "") !== month,
        ),
      );
    }
    const options = config?.functions?.valutazioni?.options;
    const labels = {
      ABA0: "Assenza",
      ABR0: "Ritardo",
      ABR1: "Ritardo breve",
      ABU0: "Uscita anticipata",
    };
    const list = (v) =>
      Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : [];
    const types = {
      NTTE: "Annotazione",
      NTCL: "Nota disciplinare",
      NTWN: "Richiamo",
      NTST: "Sanzione",
    };
    const file = (path, name) =>
      /^(noticeboard\/attach\/[A-Z_0-9]+\/\d+\/\d+|didactics\/item\/\d+)$/.test(
        path,
      )
        ? [[root + path, clean(name) || "Allegato"]]
        : [];
    const folders = materials?.didacticts ?? materials?.didactics;
    const euro = (v) =>
      Number.isFinite(v) ? v.toFixed(2).replace(".", ",") + " €" : "";
    if (interrupted.includes("personalTalks") && interrupted.includes("generalTalks"))
      interrupted.push("talks");
    const fullHomework = Array.isArray(work?.items);
    const homework = fullHomework ? work.items : denied.has("homework") ? null : week?.homeworks;
    if (!fullHomework && Array.isArray(homework)) partial.push("homework");
    if (Array.isArray(talks?.talks) !== Array.isArray(meetings?.overallTalks))
      partial.push("talks");
    const reportSet=new Set(list(docs?.schoolReports));
    const confirmed=value=>/^(true|1)$/i.test(String(value).trim());
    const seatCount=value=>/^\d+$/.test(String(value).trim()) && Number.isSafeInteger(Number(value)) ? Number(value) : null;
    const generalTalks=new Set(list(meetings?.overallTalks));
    const resultData = {
      interrupted, partial,
      materials: Array.isArray(folders)
        ? list(folders).flatMap((t) =>
            list(t.folders).flatMap((f) => {
              const entries = list(f.contents ?? f.items);
              return entries.length
                ? entries.map((x) => [
                    clean(x.shareDT || x.pubDT),
                    clean(x.contentName || x.name || x.title) || "Materiale",
                    join(t.teacherName, f.folderName),
                    clean(x.description),
                    file("didactics/item/" + x.contentId, x.contentName),
                    clean(t.teacherName), clean(f.folderName),
                  ])
                : [
                    [
                      "",
                      clean(f.folderName) || "Cartella",
                      clean(t.teacherName),
                      "Consulta sul portale.", [], clean(t.teacherName), clean(f.folderName),
                    ],
                  ];
            }),
          )
        : null,
      notes:
        notes && Object.keys(types).some((k) => Array.isArray(notes[k]))
          ? rows(
              Object.keys(types).flatMap((k) =>
                list(notes[k]).map((x) => ({ ...x, category: types[k] })),
              ),
              (x) => [
                clean(x.evtDate || x.evtDatetime),
                x.category,
                clean(x.authorName || x.teacherName),
                clean(x.ntText || x.notes || x.text),
              ],
              true,
            )
          : null,
      reports:
        Array.isArray(docs?.schoolReports) || Array.isArray(docs?.documents)
          ? rows(
              [...list(docs.schoolReports), ...list(docs.documents)],
              (x) => [
                clean(x.pubDT || x.date),
                clean(x.title || x.documentName || x.description) ||
                  "Documento",
                join(x.schoolYear, x.periodDesc),
                "Apri il portale per consultare il documento.",
                reportSet.has(x)?"report":"document",
                clean(x.outcomeDesc || x.resultDesc || x.outcome),
                list(x.subjects).map(s=>[clean(s.subjectDesc),clean(s.displayValue ?? s.grade)]).filter(r=>r[0]&&r[1]),
              ],
              true,
            )
          : null,
      teachers: rows(teachers?.teachers, (x) => [
        "",
        clean(x.teacherName),
        list(x.subjects)
          .map((y) => clean(y.description))
          .join(", "),
        confirmed(x.hasOpenTalks) ? "Colloqui aperti" : "Nessun colloquio aperto",
      ]),
      talks:
        Array.isArray(talks?.talks) || Array.isArray(meetings?.overallTalks)
          ? rows(
              [...list(talks?.talks), ...list(meetings?.overallTalks)],
              (x) => [
                clean(x.frameDate || x.date),
                clean(x.teacherName || x.description) || (generalTalks.has(x)?"Colloquio generale":"Colloquio individuale"),
                join(x.frameTimeRange || x.time, x.framePlace),
                clean(x.message),
                generalTalks.has(x)?"Generale":"Individuale",
                confirmed(x.cancelled)?"Annullato":confirmed(x.booked)?"Prenotato":clean(x.statusDesc),
                seatCount(x.availableSeats),
                clean(x.subjectDesc),clean(x.talkId || x.evtId),
              ],
            )
          : null,
      payments: Array.isArray(payments?.items)
        ? list(payments.items).flatMap((x) =>
            (list(x.payPlan).length ? list(x.payPlan) : [{}]).map((y) => [
              clean(y.deadlineDate),
              clean(x.evtDesc) || "Pagamento",
              clean(x.payReasonDesc),
              join(
                euro(y.amountDue),
                euro(y.amountPaid) && "Versato " + euro(y.amountPaid),
                y.payExpired ? "Scaduto" : "",
              ),
              euro(y.amountDue), euro(y.amountPaid), y.payExpired === true,
              Number.isFinite(y.amountDue)&&Number.isFinite(y.amountPaid)?
                euro(Math.max(0,Math.round((y.amountDue-y.amountPaid)*100)/100)):"",
            ]),
          )
        : null,

      month,
      through: stamp(until),
      identity: JSON.stringify([
        String(user.id),
        clean(user.sede_codice),
        clean(user.anno_scol),
      ]),
      averages: options?.["opt:votiHideAverage"] === false,
      absences: rows(
        attendance?.events,
        (e) => [
          clean(e.evtDate),
          Object.hasOwnProperty.call(labels, e.evtCode)
            ? labels[e.evtCode]
            : "Evento",
          join(
            e.evtHPos && e.evtHPos + "ª ora",
            e.isJustified===true || e.isJustified===1 || /^(true|1)$/i.test(clean(e.isJustified)) ||
                /^(giustificat[ao]|accettata|approvata|approved|accepted)$/i.test(clean(e.webJustifStatusDesc || e.webJustifStatus))
              ? "Giustificato"
              : /^(respinta|rifiutata|rejected|denied)$/i.test(clean(e.webJustifStatusDesc || e.webJustifStatus))
                ? "Rifiutata"
              : /^(in attesa|pending|inviata|in lavorazione)$/i.test(clean(e.webJustifStatusDesc || e.webJustifStatus)) || (!e.webJustifStatusDesc && String(e.webJustifStatus)==="1")
                ? "In attesa"
                : /^da giustificare$/i.test(clean(e.webJustifStatusDesc)) ? "Da giustificare"
                : clean(e.webJustifStatusDesc) || (clean(e.webJustifStatus) && String(e.webJustifStatus)!=="0")
                  ? "Da verificare"
                : e.isJustified === false || /^(false|0)$/i.test(clean(e.isJustified))
                  ? "Da giustificare"
                  : "",
          ),
          clean(e.justifReasonDesc),
          clean(e.evtId),
          clean(e.webJustifStatusDesc || e.webJustifStatus),clean(e.webJustifMessage),
        ],
        true,
      ),
      homework: rows(
        homework,
        (h) => [
          clean(h.expiryDate || h.assignmentDate),
          clean(h.subjectDesc) || "Compito",
          join(
            h.expiryTime,
            h.teacherName,
            h.homeworkDone || h.homeworkMarkedDone ? "Svolto" : "",
          ),
          clean(h.homeworkDesc),
          clean(h.evtId),
          !!(h.homeworkDone || h.homeworkMarkedDone),
        ],
        true,
      ),
      board: rows(
        board?.items,
        (b) => [
          clean(b.pubDT || b.cntValidFrom),
          clean(b.cntTitle) || "Avviso",
          join(b.cntCategory, b.readStatus === false ? "Da leggere" : ""),
          join(
            b.cntContent,
            b.cntValidTo && "Scadenza " + clean(b.cntValidTo),
            b.cntHasAttach ? "Allegati disponibili" : "",
          ),
          list(b.attachments).flatMap((x) =>
            file(
              "noticeboard/attach/" +
                b.evtCode +
                "/" +
                b.pubId +
                "/" +
                x.attachNum,
              x.fileName,
            ),
          ),
          clean(b.pubId),
          b.readStatus === false,
          b.cntValidInRange !== false,
          b.readStatus === true,
            /^(ministeriale|ministero|bacheca ministeriale|comunicazione ministeriale)$/i.test(clean(b.cntCategory)),
        ],
        true,
      ),
      messages: rows(
        messages?.communications,
        (m) => [
          clean(m.pubDT || m.date),
          clean(m.cntTitle || m.title || m.subject) || "Comunicazione",
          clean(m.senderName || m.authorName),
          clean(m.cntContent || m.message || m.text) ||
            "Consulta il messaggio sul portale.",
        ],
        true,
      ),
      profile: join(user.nome, user.classe_desc) || "Il mio registro",
      grades: rows(
        grades && grades.grades,
        (g) => [
          clean(g.evtDate),
          clean(g.subjectDesc),
          join(g.componentDesc, g.teacherName, g.periodLabel),
          clean(g.notesForFamily),
          clean(g.displayValue ?? g.decimalValue),
          clean(g.color),
          clean(g.periodLabel || g.periodDesc) || "Senza periodo",
          !g.noAverage && Number.isFinite(g.decimalValue)
            ? g.decimalValue
            : null,
          options?.["opt:votiWeightEnab"] === true
            ? (g.weightFactor ?? 100)
            : 100,
          clean(g.evtId),
        ],
        true,
      ),
      agenda: rows(combined("agenda", "evtDatetimeBegin"), (a) => [
        clean(a.evtDatetimeBegin),
        clean(a.subjectDesc) || "Agenda",
        join(
          a.isFullDay ? "" : clean(a.evtDatetimeBegin).slice(11, 16),
          a.authorName,
        ),
        clean(a.notes),
      ]),
      lessons: rows(combined("lessons", "evtDate"), (l) => [
        clean(l.evtDate),
        clean(l.subjectDesc),
        join(l.evtHPos && l.evtHPos + "ª ora", l.authorName),
        clean(l.lessonArg),
      ]),
    };
    if(scope && denied.size)throw "denied";
    const sections=[
        "grades",
        "agenda",
        "lessons",
        "homework",
        "absences",
        "board",
        "messages",
        "teachers",
        "notes",
        "materials",
        "talks",
        "payments",
        "reports",
      ].filter(key=>Array.isArray(resultData[key]));
    if(!sections.length)throw interrupted.length ? "network" : "unavailable";
    const instant=new Date();
    const label=pad(instant.getDate())+"/"+pad(instant.getMonth()+1)+"/"+instant.getFullYear()+" "+pad(instant.getHours())+":"+pad(instant.getMinutes());
    resultData.fetchedAt=Object.fromEntries(sections.map(key=>[key,label]));
    return resultData;
  }
  load()
    .then((data) => (result.value = data))
    .catch((e) => {
      result.value = { error: typeof e === "string" ? e : "network" };
    });
  return true;
})();
