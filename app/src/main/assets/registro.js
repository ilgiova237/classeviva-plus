// Executed only on the portal after an explicit request. No DOM or cookie access.
(() => {
  if (location.origin !== "https://web.spaggiari.eu") return false;
  const result = {};
  window.__cvPlusRead = result;
  const read = async (path) => {
    const response = await fetch("https://web.spaggiari.eu/rest/w1/" + path, {
      method: "GET",
      credentials: "same-origin",
      mode: "same-origin",
      cache: "no-store",
      redirect: "error",
      referrerPolicy: "no-referrer",
    });
    if (response.status === 401) throw "login";
    if (response.status === 403) throw "denied";
    if (!response.ok) throw "network";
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
    const through = new Date(now);
    through.setDate(now.getDate() + 6);
    const until = month === current && through > end ? through : end;
    const optional = async (path) => {
      try {
        return await read(path);
      } catch (e) {
        if (e === "login") throw e;
        return null;
      }
    };
    const [grades, week, attendance, work, board, messages, config, upcoming] =
      await Promise.all([
        optional(root + "grades26"),
        optional(root + "overview/all26/" + month + "01/" + stamp(until)),
        optional(root + "absences/details/"),
        optional(root + "homeworks/index"),
        optional(root + "noticeboard"),
        optional("noticeboarduser/" + user.id + "/communications"),
        optional(root + "_functions"),
        month === current
          ? null
          : optional(
              root + "overview/all26/" + stamp(now) + "/" + stamp(through),
            ),
      ]);
    // Keep Oggi populated when Agenda is browsing a different month.
    function combined(key, field) {
      const monthRows = week?.[key],
        recent = upcoming?.[key];
      if (!Array.isArray(monthRows) || !Array.isArray(recent)) return monthRows;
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
    const resultData = {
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
            e.isJustified
              ? "Giustificato"
              : e.webJustifStatus === 1
                ? "In attesa"
                : e.isJustified === false
                  ? "Da giustificare"
                  : "",
          ),
          clean(e.justifReasonDesc),
        ],
        true,
      ),
      homework: rows(
        work?.items ?? week?.homeworks,
        (h) => [
          clean(h.expiryDate || h.assignmentDate),
          clean(h.subjectDesc) || "Compito",
          join(
            h.expiryTime,
            h.teacherName,
            h.homeworkDone || h.homeworkMarkedDone ? "Svolto" : "",
          ),
          clean(h.homeworkDesc),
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
            b.cntHasAttach ? "Allegati sul portale" : "",
          ),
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
    if (
      ![
        "grades",
        "agenda",
        "lessons",
        "homework",
        "absences",
        "board",
        "messages",
      ].some((key) => resultData[key])
    )
      throw "unavailable";
    return resultData;
  }
  load()
    .then((data) => (result.value = data))
    .catch((e) => {
      result.value = { error: typeof e === "string" ? e : "network" };
    });
  return true;
})();
