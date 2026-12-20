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
    const day = (offset) => {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0"),
      ].join("");
    };
    const optional = async (path) => {
      try {
        return await read(root + path);
      } catch (e) {
        if (e === "login") throw e;
        return null;
      }
    };
    const [grades, week] = await Promise.all([
      optional("grades26"),
      optional("overview/all26/" + day(0) + "/" + day(6)),
    ]);
    if (!grades && !week) throw "unavailable";
    return {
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
        ],
        true,
      ),
      agenda: rows(week && week.agenda, (a) => [
        clean(a.evtDatetimeBegin),
        clean(a.subjectDesc) || "Agenda",
        join(
          a.isFullDay ? "" : clean(a.evtDatetimeBegin).slice(11, 16),
          a.authorName,
        ),
        clean(a.notes),
      ]),
      lessons: rows(week && week.lessons, (l) => [
        clean(l.evtDate),
        clean(l.subjectDesc),
        join(l.evtHPos && l.evtHPos + "ª ora", l.authorName),
        clean(l.lessonArg),
      ]),
    };
  }
  load()
    .then((data) => (result.value = data))
    .catch((e) => {
      result.value = { error: typeof e === "string" ? e : "network" };
    });
  return true;
})();
