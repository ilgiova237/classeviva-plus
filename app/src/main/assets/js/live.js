// Only trusted markup and local SVGs go into templates. Portal values are text.
const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const pages = [
  ["today", "Oggi", "calendar"],
  ["register", "Dashboard", "dashboard"],
  ["didactics", "Funzioni", "layout-grid"],
  ["menu", "Extra", "rocket"],
];
let profile,
  time,
  days,
  day = 3,
  stack = ["today"];
let period = "",
  selected = "";
const pad = (n) => String(n).padStart(2, "0");
const localDate = (d) =>
  d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const services = {
  materials: "Materiali",
  notes: "Note",
  reports: "Pagelle e documenti",
  teachers: "Docenti",
  talks: "Colloqui",
  payments: "Pagamenti",
  canteen: "Mensa", pls: "Progettazione didattica",
};
const portalLink = () =>
  profile.offline
    ? '<p class="small">Portale non disponibile offline.</p>'
    : '<a class="action" href="cvplus://portal">Apri web.spaggiari.eu</a>';
const labels = {
  services: "Servizi",
  sync: "Sincronizzazione",
  lessons: "Lezioni",
  homework: "Compiti",
  absences: "Assenze",
  board: "Bacheca",
  messages: "Messaggi",
  stats: "Statistiche",
};
function subjectGrid(subjects, all) {
  const groups = new Map();
  for (const row of all) {
    if (!groups.has(row[1])) groups.set(row[1],[]);
    groups.get(row[1]).push(row);
  }
  const mean = profile.averages ? meanOf(all) : null;
  const summary = mean === null ? "" :
    '<article class="card period-average"><h3>Media voti generale</h3>' +
    "Tutti i periodi" + '<meter min="0" max="10" value="' +
    mean + '"></meter><b>' + mean.toFixed(2).replace(".", ",") + '</b></article>';
  return summary + '<div class="grid subject-grid">' + subjects.map((name,i) => {
    const records = groups.get(name);
    const value = profile.averages ? meanOf(records) : null;
    return '<a class="card" href="#subject/' + i + '"><div class="between"><b>' +
      esc(name) + '</b>' + arrow + '</div><small>' +
      records.length + (records.length === 1 ? ' valutazione' : ' valutazioni') +
      '</small>' + (value === null ? '' : '<strong class="subject-ring ' +
      (value < 6 ? 'low' : '') + '">' + value.toFixed(2).replace(".", ",") +
      '</strong>') + '</a>';
  }).join("") + '</div>';
}
// Reuse locale data, never cache school records between profiles.
const dateFormats = new Map();
function italianDate(date, format, options) {
  if (!Number.isFinite(date.getTime())) return "Senza data";
  if (!dateFormats.has(format)) dateFormats.set(format,new Intl.DateTimeFormat("it-IT",options));
  return dateFormats.get(format).format(date);
}
function dayHeading(date,today) {
  const label = /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? italianDate(new Date(date + "T12:00:00"),"longDay", {
        weekday:"long", day:"numeric", month:"long" }) : "Senza data";
  return '<section class="'+(date===today?"today-event":"")+'"><h3>' +
    (date===today?'<span>Oggi</span> ':"") + esc(label) + '</h3>';
}
function homeworkTimeline() {
  if(!profile.homework?.length)return items("homework");
  const groups=new Map(),today=localDate(new Date());
  profile.homework.forEach(([value],i)=>{
    const date=(value||"").slice(0,10);
    if(!groups.has(date))groups.set(date,[]);
    groups.get(date).push(i);
  });
  return '<div class="agenda-rail homework-rail">'+[...groups].map(([date,ids])=>
    dayHeading(date,today)+items("homework",undefined,false,ids)+'</section>'
  ).join("")+'</div>';
}
function calendar() {
  const m =
    profile.month || localDate(new Date()).replaceAll("-", "").slice(0, 6);
  const y = +m.slice(0, 4),
    n = +m.slice(4) - 1;
  const start = new Date(y, n, 1);
  const adjacent = (delta, arrow) => {
    const d = new Date(y, n + delta, 1);
    return (
      '<a aria-label="' +
      (delta < 0 ? "Mese precedente" : "Mese successivo") +
      '" href="cvplus://month/' +
      d.getFullYear() +
      pad(d.getMonth() + 1) +
      '">' +
      arrow +
      "</a>"
    );
  };
  const monthLabel = italianDate(start,"yearMonth",{month:"long",year:"numeric"});
  const today = localDate(new Date());
  const keys = ["agenda","homework","lessons"];
  const buckets = new Map();
  const prefix = m.slice(0,4) + "-" + m.slice(4);
  // Retain original indices for links into the unfiltered data.
  for (const key of keys) {
    (profile[key] || []).forEach((row,index) => {
      const date = row[0].slice(0,10);
      if (date && !date.startsWith(prefix)) return;
      if (!buckets.has(date)) buckets.set(date,{});
      const group = buckets.get(date);
      if (!group[key]) group[key] = [];
      group[key].push(index);
    });
  }
  let grid =
    "LMMGVSD"
      .split("")
      .map((d) => "<small>" + d + "</small>")
      .join("") + "<span></span>".repeat((start.getDay() + 6) % 7);
  for (let i = 1; i <= new Date(y, n + 1, 0).getDate(); i++) {
    const date = localDate(new Date(y, n, i));
    grid +=
      '<button data-date="' +
      date +
      '" aria-pressed="' +
      (date === selected) +
      '" class="' +
      (buckets.has(date) ? "marked " : "") +
      (date === today ? "current" : "") +
      '">' +
      i +
      "</button>";
  }
  const dates = selected ? (buckets.has(selected) ? [selected] : []) : [...buckets.keys()].sort();
  const timeline = dates.map(date => {
    return dayHeading(date,today) + keys.map(k => {
      const indices = buckets.get(date)[k];
      return indices ? items(k, undefined, false, indices) : "";
    }).join("") + '</section>';
  }).join("");
  return (
    '<details class="card month-picker"' + (selected ? " open" : "") +
    '><summary>'+schoolIcon("calendar")+' '+monthLabel +
    '</summary><div class="between month">' +
    adjacent(-1, "‹") +
    "<b>" +
    monthLabel +
    "</b>" +
    adjacent(1, "›") +
    '</div>'+(!profile.offline?'<label class="month-jump">Vai al mese<input type="month" min="2000-01" max="2099-12" value="'+prefix+'"><a href="cvplus://month/'+m+'">Apri</a></label>':"")+
    '<div class="month-grid">' +
    grid +
    "</div></details>" +
    (selected
      ? '<button class="card" data-date="">' +
        dateLabel(selected) +
        " · Mostra tutto il mese</button>"
      : "") +
    (m === today.replaceAll("-","").slice(0,6)
      ? '<button class="jump-today" data-date="' + today + '">Torna a oggi</button>'
      : '<a class="jump-today" href="cvplus://month/' + today.replaceAll("-","").slice(0,6) + '">Mese corrente</a>') +
    '<div class="agenda-rail">' +
    (timeline || emptyReading(keys, "Nessuna attività nel periodo.")) +
    keys.filter(k => !profile[k]).map(k => '<p class="small">' +
      (labels[k] || "Agenda") + ' · Sezione non disponibile.</p>').join("") +
    "</div>"
  );
}
function meanOf(rows) {
  const valid = rows.filter(
    (r) => Number.isFinite(r[7]) && Number.isFinite(r[8]) && r[8] > 0,
  );
  const total = valid.reduce((sum, r) => sum + r[8], 0);
  const average = total
    ? valid.reduce((sum, r) => sum + r[7] * r[8], 0) / total
    : null;
  return average;
}
function dashboardSummary(all) {
  const current = all[0]?.[6];
  const rows = all.filter((r) => r[6] === current);
  const average = profile.averages ? meanOf(rows) : null;
  if (average === null) return "";
  const subjectCount = new Set(rows.map(r => r[1])).size;
  return (
    '<a href="#stats" class="card dashboard-mean"><strong class="' +
    (average < 6 ? "low" : "") +
    '">' +
    average.toFixed(2).replace(".", ",") +
    "</strong><div><h3>Media</h3>" +
    esc(current || "Tutto l’anno") +
    '<small>' + subjectCount + (subjectCount === 1 ? ' materia' : ' materie') + '</small><div class="flex">' +
    rows
      .slice(0, 2)
      .map((r) => gradeBadge(r, true))
      .join("") +
    "</div></div></a>"
  );
}
function statistics(grades) {
  if (!grades) return items("grades");
  const periods = [...new Set(grades.map((r) => r[6]).filter(Boolean))];
  if (!periods.includes(period)) period = "";
  const list = grades.filter((r) => !period || r[6] === period);
  const groups = new Map();
  for (const r of list) {
    if (!groups.has(r[1])) groups.set(r[1], []);
    groups.get(r[1]).push(r);
  }
  function summary(name, rows) {
    const average = meanOf(rows);
    return (
      '<article class="card"><div class="between"><b>' +
      esc(name) +
      "</b>" +
      (profile.averages && average !== null
        ? gradeBadge([
            null,
            null,
            null,
            null,
            average.toFixed(2).replace(".", ","),
            average >= 6 ? "green" : "red",
          ])
        : "") +
      "</div><small>Valutazioni · " +
      rows.length +
      "</small></article>"
    );
  }
  return (
    '<select aria-label="Periodo" id="period">' +
    ["", ...periods]
      .map(
        (v, i) =>
          '<option value="' +
          i +
          '" ' +
          (v === period ? "selected" : "") +
          ">" +
          esc(v || "Tutto l’anno") +
          "</option>",
      )
      .join("") +
    "</select>" +
    '<p class="small">' +
    (profile.averages
      ? "Medie indicative dei voti numerici che fanno media, con i pesi previsti dalla scuola."
      : "Medie non disponibili per questo profilo.") +
    "</p>" +
    summary("Tutte le materie", list) +
    Array.from(groups, ([name, rows]) => summary(name, rows)).join("")
  );
}
document.addEventListener("change", (e) => {
  if (e.target.matches('input[name="theme"]')) {
    themeChoice = e.target.value;
    applyAppearance();
  }
  if (e.target.id !== "period") return;
  period = e.target.selectedIndex
    ? e.target.selectedOptions[0].textContent
    : "";
  liveRender();
});
const dateLabel = (value) => value.slice(0, 10).split("-").reverse().join("/");
const arrow = '<span class="arrow">' + schoolIcon("arrow-right") + "</span>";
function gradeBadge(row, mini = false) {
  const color = { red: "bad", green: "", yellow: "yellow" }[row[5]];
  const cls = typeof color === "string" ? color : "neutral";
  return (
    '<span class="badge ' +
    cls +
    (mini ? " mini" : "") +
    (row[4].length > 3 ? " long" : "") +
    '">' +
    esc(row[4] || "–") +
    "</span>"
  );
}
const sectionIcons = {
  grades: "notebook-tabs",
  agenda: "calendar-days",
  homework: "list-checks",
  materials: "folder",
  lessons: "book-open",
  absences: "clock",
  board: "mail",
  messages: "mail-open",
  subjects: "graduation-cap",
  stats: "chart-column",
  sync: "database",
  services: "layout-grid",
  teachers: "users",
  talks: "calendar",
  payments: "wallet",
  reports: "files",
  notes: "file-text",
};
function leading(key, row) {
  if (key === "grades") return gradeBadge(row);
  if (key === "absences") {
    const code = row[1].startsWith("Ritardo")
      ? "R"
      : row[1] === "Uscita anticipata"
        ? "U"
        : "A";
    return '<span class="badge event ' + code + '">' + code + "</span>";
  }
  return sectionIcons[key]
    ? '<span class="tile-icon">' + schoolIcon(sectionIcons[key]) + "</span>"
    : "";
}
function link(target, label) {
  return (
    '<a class="card between" href="#' +
    target +
    '">' +
    (sectionIcons[target]
      ? '<span class="tile-icon">' +
        schoolIcon(sectionIcons[target]) +
        "</span>"
      : "") +
    "<b>" +
    esc(label) +
    "</b>" +
    arrow +
    "</a>"
  );
}
function emptyState(message, offline = false) {
  return (
    '<div class="state-card"><img alt="" src="' +
    (offline ? "images/offline_sticker" : "images/empty_page_sticker") +
    '.svg"><b>' +
    message +
    "</b></div>"
  );
}
const daySections = ["homework", "lessons", "agenda", "absences", "notes"];
function incompleteRead(key) {
  return profile.interrupted?.includes(key) || profile.partial?.includes(key) || profile.stale?.[key];
}
function emptyReading(keys, message) {
  if (keys.some(incompleteRead))
    return emptyState("Lettura incompleta. Alcune attività potrebbero mancare.", profile.offline);
  if (keys.some(key => !Array.isArray(profile[key])))
    return emptyState("Nessuna attività nelle sezioni disponibili.", profile.offline);
  return emptyState(message);
}
function items(key, filter = () => true, mini = false, indices = null) {
  const rows = profile[key];
  const standalone = stack[stack.length - 1] === key && key !== "agenda";
  if (standalone && !rows?.length && incompleteRead(key))
    return emptyState("Lettura incompleta per questa sezione.", profile.offline);
  if (standalone && !rows)
    return emptyState("Sezione non disponibile.", profile.offline);
  if (standalone && !rows.length)
    return emptyState("Nessun elemento nel periodo.");
  if (!rows) return '<p class="small">Sezione non disponibile.</p>';
  return (
    (indices || rows)
      .map((entry, pos) => {
        const i = indices ? entry : pos;
        const row = rows[i];
        if (!filter(row, i)) return "";
        const grade = key === "grades";
        if(key==="board" && document.body.dataset.screen==="board")return noticeRow(row,i);
        const href = "#" + key + "/" + i;
        if (mini)
          return (
            '<a class="flex summary" href="' +
            href +
            '">' +
            gradeBadge(row, true) +
            "<b>" +
            esc(row[1].toUpperCase()) +
            "</b>" +
            (document.body.dataset.screen === "register"
              ? "<small>" + esc(row[2].split("·")[0]) + "</small>"
              : "") +
            "</a>"
          );
        return (
          '<a class="row" href="' +
          href +
          '">' +
          (document.body.dataset.screen==="homework" ? "" : leading(key, row)) +
          "<div><b>" +
          (key === "absences" && document.body.dataset.screen === "absences" && row[0]
            ? esc(dateLabel(row[0])) : esc(row[1])) +
          "</b><small>" +
          (key === "absences" && document.body.dataset.screen === "absences" && row[0]
            ? esc(row[1]) + " · " : document.body.dataset.screen==="agenda"
            ? "<b>"+({agenda:"Agenda",homework:"Compito",lessons:"Lezione"})[key]+"</b>"
            : ["today","homework"].includes(document.body.dataset.screen) || !row[0]
            ? "" : schoolIcon("calendar") + " " + esc(dateLabel(row[0]))) +
          " " +
          (key==="talks" && row[4]?esc([row[4],row[5]].filter(Boolean).join(" · "))+" · ":"")+
          esc(row[2]) +
          "</small>" +
          (grade
            ? "" : "<p>" + esc(row[3]) + "</p>") +
          "</div>" +
          (key==="homework" && ["today","homework"].includes(document.body.dataset.screen)
            ? '<span role="img" aria-label="'+(row[5]?"Svolto":"Da svolgere")+'" class="task-state '+(row[5]?"done":"")+'">'+schoolIcon("check")+'</span>'
            : schoolIcon("chevron-right")) +
          "</a>" +
          (key==="homework" && document.body.dataset.screen==="today" && row[3] &&
            (row[3].length>70 || row[3].split("\n").length>3)
            ? '<button class="read-homework" aria-expanded="false">Vedi di più</button>' : "")
        );
      })
      .join("") || '<p class="small">Nessun elemento nel periodo.</p>'
  );
}
function initials() {
  return esc(
    profile.profile
      .split("·")[0]
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0])
      .join("")
      .toUpperCase() || "•",
  );
}
function accountCards() {
  return (
    '<div class="accounts" role="group" aria-label="Profili"><article class="card"><span class="monogram">' +
    initials() +
    "</span><b>" +
    esc(profile.profile) +
    "</b><small>Profilo " +
    (profile.slot === 2 ? 2 : 1) +
    "</small><strong>Attivo</strong></article>" +
    (profile.canOpenSecond
      ? '<a class="card" href="cvplus://second">' +
        schoolIcon("users") +
        "Apri profilo 2</a>"
      : "") +
    "</div>"
  );
}
function attendanceMonths() {
  const months = new Map();
  for (const [date, type, status] of profile.absences || []) {
    const key = /^\d{4}-(0[1-9]|1[0-2])-/.test(date) ? date.slice(0,7) : "";
    if (!months.has(key)) months.set(key, [0,0,0,0,0]);
    const counts = months.get(key);
    const index = ["Assenza","Ritardo","Uscita"].findIndex(name => type.startsWith(name));
    counts[index < 0 ? 3 : index]++;
    if (status.includes("Da giustificare")) counts[4]++;
  }
  return [...months.keys()].sort().reverse().map(key => {
    const title = key ? new Date(key + "-01T12:00:00").toLocaleDateString("it-IT",
      {month:"long",year:"numeric"}) : "Senza data";
    const counts = months.get(key);
    return '<article class="card month-counts"><h3>' + esc(title) + '</h3>' +
      ["Assenze","Ritardi","Uscite","Altri eventi","Da giustificare"].map((label,i) =>
        i >= 3 && !counts[i] ? "" : '<div class="between"><span>' + label +
        '</span><b>' + counts[i] + '</b></div>').join("") + '</article>';
  }).join("");
}
function subjectPeriods(rows) {
  const groups = new Map();
  for (const row of rows) {
    const key = row[6] || "Periodo non indicato";
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(row);
  }
  return '<div class="period-cards">' + [...groups].map(([label,list]) => {
    const mean = profile.averages ? meanOf(list) : null;
    return '<article class="card"><b>' + esc(label) + '</b><small>' +
      list.length + (list.length === 1 ? ' voto' : ' voti') + '</small>' +
      (mean === null ? "" : '<strong>Media ' + mean.toFixed(2).replace(".",",") +
        '</strong>') + '</article>';
  }).join("") + '</div>';
}
function attendanceCard() {
  if (!profile.absences) return "";
  const groups = [
    ["Assenza", "Assenze", "A"],
    ["Ritardo", "Ritardi", "R"],
    ["Uscita", "Uscite", "U"],
  ];
  return (
    '<a class="card attendance-summary" href="#absences"><h3 class="between">Assenze' +
    arrow +
    '</h3><div class="grid">' +
    groups
      .map(([prefix, label, code]) => {
        const list = profile.absences.filter((row) =>
          row[1].startsWith(prefix),
        );
        return (
          '<div class="flex"><span class="badge event ' +
          code +
          '">' +
          list.length +
          "</span><div><b>" +
          label +
          "</b><small>" +
          list.filter((row) => row[2].includes("Da giustificare")).length +
          " da giustificare</small></div></div>"
        );
      })
      .join("") +
    "</div></a>"
  );
}
let lastView;
const scrollHistory = [];
let swipeStart;
document.addEventListener("touchstart", e => {
  swipeStart = e.touches.length === 1 && e.target.closest("main") &&
    !e.target.closest("input,select,button,dialog,.month-grid") &&
    document.querySelector("header .tabs") ? e.touches[0] : null;
}, {passive:true});
document.addEventListener("touchcancel", () => { swipeStart = null; });
document.addEventListener("touchend", e => {
  const start = swipeStart;
  swipeStart = null;
  if (!start || !e.changedTouches.length || document.querySelector("dialog[open]")) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) < 70 || Math.abs(dy) * 2 > Math.abs(dx)) return;
  const tab = document.querySelector("header .tabs .active");
  (dx < 0 ? tab?.nextElementSibling : tab?.previousElementSibling)?.click();
}, {passive:true});
let themeChoice = "default";
let initialTheme = "light";
function applyAppearance() {
  document.documentElement.dataset.appearance =
    themeChoice === "default" ? initialTheme : themeChoice;
}
let groupByTeacher = false;
function materialFolders() {
  if (!profile.materials?.length) return items("materials");
  const groups = new Map();
  profile.materials.forEach((row,i) => {
    const teacher = row[5] || row[2] || "Docente non indicato";
    const folder = row[6] || "Materiali";
    const key = JSON.stringify(groupByTeacher ? [teacher] : [teacher,folder]);
    if (!groups.has(key)) groups.set(key,{teacher,folder,indices:[]});
    groups.get(key).indices.push(i);
  });
  return '<button class="group-folders" aria-pressed="' + groupByTeacher + '">' +
    schoolIcon("user-round") + (groupByTeacher ? 'Mostra cartelle' : 'Raggruppa per docente') +
    '</button>' + [...groups.values()].map(({teacher,folder,indices}) =>
      '<details class="material-folder card"><summary>' + schoolIcon("folder") +
      '<div><b>' + esc(groupByTeacher ? teacher : folder) + '</b><small>' +
      (groupByTeacher ? '' : esc(teacher) + ' · ') + indices.length +
      (indices.length === 1 ? ' elemento' : ' elementi') + '</small></div>' +
      schoolIcon("chevron-down") + '</summary>' + items("materials",undefined,false,indices) +
      '</details>').join("");
}
function lessonSummary(index) {
  const name = profile.lessons[index][1];
  const panel = document.createElement("dialog");
  panel.className = "filters-sheet lesson-summary";
  panel.setAttribute("aria-label","Riepilogo lezioni");
  const dates = profile.lessons.filter(row => row[1] === name &&
    (!profile.month || !row[0] || row[0].slice(0,7).replace("-", "") === profile.month))
    .sort((a,b) => b[0].localeCompare(a[0]));
  panel.innerHTML = '<div class="between"><h3>Riepilogo</h3><button>Chiudi</button></div>' +
    dates.map(row => '<article class="card"><b>' + esc(name) + '</b><small>' +
      esc(dateLabel(row[0])) + ' · ' + esc(row[2]) + '</small><p>' +
      esc(row[3] || "Nessuna annotazione") + '</p></article>').join("");
  panel.querySelector("button").onclick = () => panel.dismiss();
  panel.onclose = () => panel.remove();
  document.body.append(panel);
  openPanel(panel);
}
const gradeSubjects = rows => [...new Set(rows.map(row => row[1]))];
const gradeTerms = rows => [...new Set(rows.map(row => row[6]).filter(Boolean))].reverse();

// Routes use indices within one snapshot. Rebind by label on same-profile refresh.
function refreshGradeRoutes(before, after) {
  stack = stack.map(route => {
    const match = /^(subject\/|term-)(\d+)$/.exec(route);
    if (!match) return route;
    const subject = match[1] === "subject/";
    const labelsFor = subject ? gradeSubjects : gradeTerms;
    const label = labelsFor(before)[Number(match[2])];
    const index = label ? labelsFor(after).indexOf(label) : -1;
    if (index >= 0) return match[1] + index;
    // Leave a missing subject for the detail cleanup in liveUpdate.
    return subject ? "subject/missing" : "grades";
  });
}
function liveRender() {
  const [route, num] = stack[stack.length - 1].split("/");
  let term = /^term-\d+$/.test(route) ? Number(route.slice(5)) : -1;
  const page = term >= 0 ? "grades" : route === "disciplinary" ? "notes" :
    ["donations","paid"].includes(route) ? "payments" : route;
  document.body.dataset.screen = page;
  document.body.classList.toggle("subpage",stack.length>1);
  document.querySelector("nav").inert=stack.length>1;
  const all = profile.grades || [];
  const subjects = ["subjects","subject","grades"].includes(page) ? gradeSubjects(all) : [];
  const latest = page !== "today" && page !== "register" ? "" :
    '<article class="card latest"><a href="#grades"><h3 class="between">Valutazioni ' +
    arrow +
    '</h3></a><div class="grid">' +
    items("grades", undefined, true, [0,1,2,3].slice(0,all.length)) +
    "</div>"+(page==="register" && all.length>4 ?
      '<details class="more-grades"><summary>Altre valutazioni · '+(all.length-4)+'</summary></details>' : "")+"</article>";
  let title =
      (page === "agenda" ? "Agenda" : pages.find((p) => p[0] === page)?.[1]) ||
      labels[page] ||
      services[page] ||
      (page === "account" ? "Account" : "Valutazioni"),
    body = "",
    more = "";
  if (num !== undefined && page !== "subject") {
    const row = profile[page][Number(num)];
    body =
      '<article class="card grade-detail">' +
      (page === "grades" ? gradeBadge(row) : "") +
      "<h2>" +
      esc(row[1]) +
      "</h2><small>" +
      esc(dateLabel(row[0])) +
      "</small><p>" +
      esc(row[2]) +
      "</p><hr><p>" +
      esc(row[3] || "Nessuna annotazione") +
      "</p></article>";
  } else if (page === "today") {
    title =
      '<span class="logo"><span aria-hidden="true">&#xe902;</span>+</span>';
    const date = days[day];
    const firstDay = Math.max(0, Math.min(3, day - 3));
    more =
      '<button class="strip-month" aria-label="Seleziona data">' +
      italianDate(date,"month",{month:"long"}) + ' ▾' +
      '</button><div class="days">' +
      days
        .slice(firstDay, firstDay + 7)
        .map((d, index) => {
          const i = index + firstDay;
          return (
            '<button data-day="' +
            i +
            '" class="' +
            (i === day ? "chosen" : "") +
            '">' +
            italianDate(d,"weekday",{weekday:"narrow"}) +
            "<b>" +
            d.getDate() +
            "</b></button>"
          );
        })
        .join("") +
      "</div>";
    const same = (r) => r[0].slice(0, 10) === localDate(date);
    body =
      daySections
        .map((key) => {
          if (!profile[key]?.some(same)) return "";
          return (
            '<section data-daily="'+key+'"><h3 class="between">' +
            (labels[key] || services[key] || "Agenda") +
            '<a href="#' +
            key +
            '">Vedi tutti</a></h3>' +
            items(key, same) +
            "</section>"
          );
        })
        .join("") ||
      emptyReading(daySections, "Nessuna attività disponibile per il giorno selezionato.");
    body += latest;
  } else if (page === "didactics") {
    body = functionTiles(true);
  } else if (page === "register") {
    body = registerContent(all, latest);
  } else if (page==="ministerial"){
    title="Bacheca Ministeriale";
    body='<p class="small">Solo avvisi classificati come ministeriali nella Bacheca caricata. Verifica gli altri sul portale.</p>'+
      sectionSubset("board",r=>r[9]===true,"Nessun avviso ministeriale identificato.")+portalLink();
  } else if (["schoolWeb","previousYear","support","schoolInfo","schoolBadge"].includes(page)) {
    const [label,description] = {
      schoolWeb:["ClasseViva Web","Consulta il registro e i servizi messi a disposizione dalla scuola."],
      previousYear:["Anno precedente web","Seleziona l’anno precedente nel portale, se disponibile per il tuo profilo."],
      support:["Assistenza","Per ricevere assistenza sul registro, apri il portale o contatta la segreteria della scuola."],
      schoolInfo:["Presentazione Scuola","Cerca le informazioni sul tuo istituto nel portale della scuola."],
      schoolBadge:["Visualizza Badge","Per il badge valido usa l’app ufficiale o il servizio indicato dalla scuola. ClasseViva+ non genera un codice sostitutivo."]
    }[page];
    title = label;
    body = '<article class="card"><h3>'+label+'</h3><p>'+description+'</p></article>'+portalLink();
  } else if (page === "scan") {
    title="Scansiona QR Code";
    body='<article class="card"><h3>Leggi un codice</h3><p>Scatta una foto ravvicinata o scegli un’immagine. Il risultato viene mostrato sul telefono senza aprire collegamenti.</p></article>'+
      '<a class="action launch" href="cvplus://scan">Scansione dal vivo</a><a class="action outline launch" href="cvplus://photo">Scatta foto</a><a class="action outline" href="cvplus://pick">Scegli immagine</a>';
  } else if (page === "account") {
    body =
      [["schoolBadge","Visualizza Badge","id-card"],["scan","Scansiona QR Code","camera"],
       ["schoolInfo","Presentazione Scuola","institution"],["support","Assistenza","support"],
       ["previousYear","Anno precedente web","history"]].map(([key,text,glyph])=>
        '<a class="card account-option" href="#'+key+'">'+schoolIcon(glyph)+'<b>'+text+'</b></a>').join("") +
      '<button class="profile-switch card"><span class="monogram">'+initials()+'</span><b>'+esc(profile.profile)+'</b><span>'+(profile.canOpenSecond?"Scegli profilo":"Profilo")+'</span></button>'+
      '<a class="card between" href="#preferences">' + schoolIcon("settings") +
      '<b>Aspetto del registro</b>' + arrow + '</a>' +
      (profile.slot === 2
        ? ""
        : '<a class="card" href="cvplus://digital">SPID o CIE · Accesso ufficiale</a>') +
      link("services", "Servizi") +
      (remembered ? link("sync", "Sincronizzazione") : "") +
      '<a class="action outline" href="cvplus://exit">Esci e rimuovi la sessione</a>';
  } else if (page === "preferences") {
    title = "Aspetto";
    body = '<article class="card appearance"><h3>Tema</h3>' +
      [["default", "Come all’apertura"], ["light", "Chiaro"], ["dark", "Scuro"]]
        .map(([value,label]) => '<label class="between"><img alt="" src="images/theme_'+
          ({default:"system",light:"white",dark:"dark"})[value]+'_prev.svg"><b>' + label + '</b>' +
          '<input type="radio" name="theme" value="' + value + '"' +
          (themeChoice === value ? " checked" : "") + '></label>').join("") +
      '<p class="small">La scelta vale fino alla chiusura del registro.</p></article>';
  } else if (page === "menu") {
    title = "ClasseViva Extra";
    body = extraCover(true) +
      accountCards() +
      link("account", "Account") +
      '<div class="grid">' +
      link("grades", "Valutazioni") +
      Object.entries(labels)
        .filter(([k]) => k !== "sync" || remembered)
        .map(([k, v]) => link(k, v))
        .join("") +
      "</div>" +
      '<a class="action" href="cvplus://exit">Esci e rimuovi la sessione</a>';
  } else if (page === "services") {
    body =
      '<div class="grid">' +
      Object.entries(services)
        .map(([k, v]) => link(k, v))
        .join("") +
      '</div><article class="card"><h3>Portale della scuola</h3><p>Per cambiare profilo, giustificare, prenotare, firmare o consultare la mensa, seleziona il servizio disponibile nel portale.</p>' +
      portalLink() +
      "</article>";
  } else if (page === "sync") {
    body =
      '<article class="card"><h3>Ultima lettura</h3>' +
      esc(time) +
      (profile.offline ? " · Offline" : "") +
      "<p>La copia cifrata è accessibile a chi può aprire l’app su questo telefono.</p></article>" +
      (remembered
        ? '<a class="card between" href="cvplus://copy">' +
          (profile.copy
            ? "Elimina copia offline"
            : "Salva copia offline cifrata") +
          "</a>"
        : "") +
      (profile.copy && remembered
        ? '<a class="card between" href="cvplus://categories"><b>Categorie di avvisi</b>' +
          '<span>' + esc(profile.alertCount ?? 4) + ' / 4</span></a>' : "") +
      (profile.copy
        ? '<article class="card"><h3>In background</h3><p>Controllo ogni 30 minuti circa con rete e sessione attive. Scegli quali avvisi ricevere.</p><a class="action" href="cvplus://background">' +
          (profile.background
            ? "Disattiva sincronizzazione"
            : "Attiva sincronizzazione") +
          "</a>" +
          (profile.background && !profile.alerts
            ? '<aside class="notice-disabled" role="status">Notifiche disattivate nelle impostazioni Android.'+
              '<a href="cvplus://notification-settings">Apri impostazioni notifiche</a></aside>'
            : "") +
          "</article>"
        : '<p class="small">Attiva la copia offline per sincronizzare anche ad app chiusa.</p>');
    if (profile.copy && profile.background)
      body +=
        '<a class="card" href="cvplus://alerts">' +
        (profile.notify === false ? "Attiva avvisi" : "Silenzia avvisi") +
        "</a>";
    if (profile.copy && remembered && profile.background) {
        body += '<p class="small">Ultima copia in background · ' +
          (esc(profile.lastBackground) || "In attesa del primo aggiornamento") + '</p>';
    }
    const sections = Object.entries({
      grades: "Valutazioni", agenda: "Agenda", ...labels, ...services,
    }).filter(([key]) => Array.isArray(profile[key]) || profile[key] === null);
    const rows = sections.map(([key, name]) => {
      const previous = profile.stale?.[key];
      const missing = profile[key] === null;
      const interrupted = profile.interrupted?.includes(key);
      const incomplete = profile.partial?.includes(key);
      const status = previous ? "Copia del " + esc(previous)
        : missing ? (interrupted ? "Lettura interrotta" : "Non disponibile")
        : incomplete ? (profile.offline ? "Copia parziale" : "Lettura parziale")
        : profile.offline ? "Copia offline" : "Aggiornata";
      const tone = previous || interrupted || incomplete ? "pending" :
        missing || profile.offline ? "neutral" : "current";
      return '<li class="' + tone + '" data-section="' + key + '"><span>' +
        name + '</span><strong>' + status + '</strong></li>';
    });
    body += '<article class="card"><h3>Stato dei dati</h3>' +
      '<ul class="sync-list">' + rows.join("") + '</ul>' +
      '<p class="small">Le sezioni disponibili dipendono dalla scuola e dal profilo.</p>' +
      '<a class="action" href="cvplus://refresh">Aggiorna ora</a></article>';
  } else if (page === "notes") {
    const discipline = route === "disciplinary";
    more = '<div class="tabs work-tabs"><a href="#notes" class="'+(!discipline?"active":"")+'">Annotazioni</a>'+
      '<a href="#disciplinary" class="'+(discipline?"active":"")+'">Note disciplinari</a></div>';
    const matchesTab = row => (row[1] !== "Annotazione") === discipline;
    body = (incompleteRead("notes") && !profile.notes?.some(matchesTab)
      ? emptyState("Lettura incompleta per questa sezione.",profile.offline)
      : items("notes",matchesTab)) + portalLink();
  } else if (page === "payments") {
    more = '<div class="tabs work-tabs payment-tabs">' +
      [["payments","Scadenze"],["donations","Erogazioni liberali"],["paid","Pagamenti"]].map(([key,text])=>
        '<a href="#'+key+'" class="'+(route===key?"active":"")+'">'+text+'</a>').join("")+'</div>';
    if (route === "donations") {
      body = '<article class="card"><h3>Erogazioni liberali</h3><p>Consulta le iniziative della scuola nel portale.</p></article>';
    } else {
      // A payment can be partial. Keep all deadlines even when a transfer is recorded.
      const visible = row => route !== "paid" ||
        Number(String(row[5] || "").replace(" €","").replace(",",".")) > 0;
      body = profile.payments && !profile.payments.some(visible) && incompleteRead(page)
        ? emptyState("Lettura incompleta per questa sezione.",profile.offline)
        : profile.payments && !profile.payments.some(visible)
        ? '<div class="service-empty">'+schoolIcon("payment")+'Pagina vuota</div>'
        : items(page,visible);
    }
    body += portalLink();
  } else if (page==="reports"||page==="results"){
    const results=page==="results";
    title=results?"Scrutini":"Pagelle e documenti";
    if(!results)more=serviceTabs(page,[["reports","Documenti"],["results","Scrutini"]]);
    const empty=Array.isArray(profile.reports)&&!incompleteRead("reports")&&!profile.reports.some(r=>r[4]==="report");
    body=!results?items("reports")+portalLink():
      (empty?'<div class="service-empty chart-empty">'+schoolIcon("chart")+'<span>Pagina vuota</span></div>':
        sectionSubset("reports",r=>r[4]==="report","Nessuno scrutinio riconosciuto."))+
      '<a class="action outline" href="#reports">Tutti i documenti</a>'+portalLink();
  } else if(page==="justify"){
    title="Assenze";
    more=serviceTabs(page,excuseTabs);
    body=justifications()+portalLink();
  } else if(page==="canteen"||page==="pls"){
    body=schoolFiles(page);
  } else if (page === "homework") {
    body=homeworkTimeline();
  } else if (services[page]) {
    body =
      (page === "materials" ? materialFolders() : page === "talks" && profile.talks?.length === 0 && !incompleteRead("talks")
        ? '<div class="service-empty">' + schoolIcon("users") + 'Nessun colloquio disponibile.</div>'
        : items(page)) +
      (page === "talks" ? link("teachers", "Docenti e disponibilità") : "") +
      portalLink();
  } else if (page === "agenda") body = calendar();
  else if (page === "absences") {
    more=serviceTabs(page,excuseTabs);
    if (!profile.absences?.length) body=items(page);
    else {
      const byStatus = new Map();
      profile.absences.forEach((row,index)=>{
        const status=["Rifiutata","Da giustificare","In attesa","Giustificato"].find(s=>row[2].includes(s)) || "Altri eventi";
        if (!byStatus.has(status)) byStatus.set(status,[]);
        byStatus.get(status).push(index);
      });
      body=[...byStatus].map(([status,indices])=>'<section class="event-group'+(status==="Rifiutata"?" denied":"")+'"><h3>'+
        (status==="Giustificato"?"Giustificate":status)+'</h3>'+items(page,undefined,false,indices)+'</section>').join("");
    }
  } else if (page === "attendance") {
    title = "Assenze";
    more=serviceTabs(page,excuseTabs);
    body = profile.absences ? attendanceCard() +
      schoolMonths(profile.absences.map(([date,type])=>[date.slice(0,10),
        type.startsWith("Assenza") ? "absent" : type.startsWith("Ritardo") ? "late" :
        type.startsWith("Uscita") ? "out" : "multiple"]), new Date()) +
      '<details class="card"><summary>Conteggi mensili</summary>'+attendanceMonths()+'</details>'
      : emptyState("Sezione non disponibile.");
  } else if (page === "grades" || page === "subjects" || page === "stats") {
    const periods = gradeTerms(all);
    if (term >= periods.length) term = -1;
    more =
      '<div class="tabs grade-tabs"><a href="#grades" class="' +
      (page === "grades" && term < 0 ? "active" : "") +
      '">Ultime valutazioni</a><a href="#subjects" class="' +
      (page === "subjects" ? "active" : "") +
      '">Materie</a>' + periods.map((label,i) =>
        '<a href="#term-' + i + '" class="' + (term === i ? "active" : "") +
        '">' + esc(label) + '</a>').join("") + '<a href="#stats" class="' +
      (page === "stats" ? "active" : "") +
      '">Statistiche</a></div>';
    body =
      page === "stats"
        ? statistics(profile.grades)
        : page === "subjects" && subjects.length
          ? subjectGrid(subjects, all)
          : items("grades", row => term < 0 || row[6] === periods[term]);
  } else if (page === "subject") {
    body =
      "<h2>" +
      esc(subjects[num]) +
      "</h2>" +
      subjectPeriods(all.filter(r => r[1] === subjects[num])) +
      items("grades", (r) => r[1] === subjects[num]);
  } else
    body =
      (page === "lessons" && profile.month
        ? '<h3 class="lesson-period">' +
          profile.month.slice(4) +
          "/" +
          profile.month.slice(0, 4) +
          "</h3>"
        : "") +
      items(
        page,
        (r) =>
          page !== "lessons" ||
          !profile.month ||
          !r[0] ||
          r[0].slice(0, 7).replace("-", "") === profile.month,
      );
  if (page === "materials" || page === "homework") {
    title = "Compiti/Materiali";
    more = '<div class="tabs work-tabs">' + [["homework","Compiti"],["materials","Materiali"]]
      .map(([key,label]) => '<a href="#' + key + '" class="' +
        (page === key ? "active" : "") + '">' + label + '</a>').join("") + '</div>';
  }
  const searchable=["grades","lessons","agenda","subject","absences","homework","board","messages",...Object.keys(services)].includes(page) && body.includes('class="row"');
  const collapsible=searchable || (page==="agenda" && !profile.offline);
  document.body.classList.toggle("can-search",collapsible);
  if (page === "payments") title = "PagoOnline";
  const back =
    stack.length > 1
      ? '<a aria-label="Indietro" href="#back">' +
        schoolIcon("chevron-right") +
        "</a>"
      : "";
  document.querySelector("header").innerHTML =
    '<div class="between"><div class="title">' +
    back +
    title +
    "</div>" +
    (page === "register" ? '<button class="edit-register" aria-label="Personalizza Dashboard">'+schoolIcon("pencil")+'</button>' : "") +
    (collapsible ? '<button class="toggle-search" aria-label="Cerca e filtra" aria-expanded="false">' +
      schoolIcon("search") + '</button>' : "") +
    (page === "account"
      ? '<a href="#preferences" aria-label="Impostazioni">' + schoolIcon("settings") + '</a>'
      : page === "today"
      ? '<div class="top-tools"><a href="#support" aria-label="Assistenza">' +
        schoolIcon("support") +
        '</a><a href="#agenda" aria-label="Agenda">' +
        schoolIcon("calendar-days") +
        '</a><a class="monogram" aria-label="Account" href="#account">' +
        initials() +
        "</a></div>"
      : "") +
    (["menu","sync"].includes(page)?'<a class="header-refresh" href="cvplus://refresh" aria-label="Aggiorna">'+schoolIcon("refresh")+'</a>'+
      (remembered?'<a class="leave" href="cvplus://close" aria-label="Chiudi">'+schoolIcon("chevron-down")+'</a>':""):"") +
    '</div><div class="account' +
    (profile.offline ? " offline" : "") +
    '">' +
    (profile.offline ? "Offline · " : "") +
    esc(time) +
    " · " +
    (profile.slot === 2 ? "Profilo 2 · " : "") +
    esc(profile.profile) +
    "</div>" +
    more;
  const main = document.querySelector("main");
  if (searchable) {
    body =
      '<label class="finder">' +
      schoolIcon("search") +
      '<input type="search" aria-label="Cerca" placeholder="Cerca"></label><div hidden class="no-match">' +
      emptyState("Nessun risultato") +
      "</div>" +
      body;
  }
  if (profile.offline && (page === "sync" || page === "menu"))
    body = emptyState("Stai consultando la copia offline", true) + body;
  const filters = {
    agenda: ["Materia", ...new Set(page === "agenda" ?
      ["agenda","homework","lessons"].flatMap(key => (profile[key] || []).map(r => r[1])) : [])],
    board: ["Tutte le comunicazioni", "Da leggere", "Con allegati", "In corso"],
    homework: ["Tutti i compiti", "Da svolgere", "Svolti"],
    absences: [
      "Tutti gli eventi",
      "Da giustificare",
      "Ritardi",
      "Uscite anticipate",
    ],
    grades: ["Tutte le materie", ...subjects],
    lessons: [
      "Tutte le materie",
      ...new Set(page === "lessons" ? (profile.lessons || []).map(r => r[1]) : []),
    ],
  };
  if (filters[page] && body.includes('class="row"'))
    body =
      '<select class="section-filter" aria-label="Filtra">' +
      filters[page]
        .map((v, i) => '<option value="' + i + '">' + esc(v) + "</option>")
        .join("") +
      "</select>" +
      body;
  if (page === "agenda" && searchable)
    body = '<div class="agenda-filters"><button class="agenda-subject" aria-haspopup="dialog">'+schoolIcon("filter")+
      '<span>Materia</span></button><select class="agenda-kind" aria-label="Tipo di attività">'+
      '<option value="">Tutte le attività</option><option value="agenda">Agenda</option>'+
      '<option value="lessons">Lezioni</option><option value="homework">Compiti</option></select></div>'+body;
  if (page === "board" && body.includes('class="row"'))
    body = '<label class="board-switch card between">Nascondi comunicazioni non attive' +
      '<input type="checkbox" role="switch" id="active-only"></label>' + body;
  document.body.classList.remove("search-open");
  if (page === "homework" && body.includes('class="row"'))
    body = '<button type="button" class="pick-subject" aria-haspopup="dialog">' +
      schoolIcon("filter") + '<span>Materia</span></button>' +
      '<button class="pick-month" aria-haspopup="dialog">' + schoolIcon("calendar") +
      '<span>Tutti i mesi</span></button>' + body;
  const names = { ...services, ...labels, grades: "Valutazioni", agenda: "Agenda" };
  const relevant = page === "today" ? [...daySections, "grades"] :
    ["subjects","subject","stats"].includes(page) ? ["grades"] :
    page === "results" ? ["reports"] : page === "ministerial" ? ["board"] :
    ["attendance","justify"].includes(page) ? ["absences"] :
    page === "agenda" ? ["agenda","homework","lessons"] :
    page === "register" ? ["grades","absences","agenda","lessons","homework","board","reports","talks","notes"] : [page];
  const failed = relevant.filter(key => names[key] && profile.interrupted?.includes(key) &&
    !profile.stale?.[key] && !profile.partial?.includes(key));
  const retryLink = profile.offline || page === "sync" ? "" :
    '<a class="action" href="cvplus://refresh">Riprova ora</a>';
  if (failed.length) {
    body = '<aside class="card stale interrupted"><b>Lettura interrotta · ' +
      failed.map(key => names[key]).join(", ") + '</b>' + retryLink + '</aside>' + body;
  }
  const partialNames = {agenda:"Agenda", lessons:"Lezioni", homework:"Compiti", talks:"Colloqui"};
  const partialSections = Object.keys(partialNames).filter(key =>
    profile.partial?.includes(key) && !profile.stale?.[key] &&
    (page === key || page === "sync" || (["today","register","agenda"].includes(page) && key !== "talks")));
  if (partialSections.length) {
    body = '<aside class="card stale"><b>Dati parziali · ' +
      partialSections.map(key => partialNames[key]).join(", ") +
      '</b><p>Alcune voci potrebbero mancare.</p>' + (failed.length ? "" : retryLink) + '</aside>' + body;
  }
  if(page==="sync"&&profile.fetchedAt){
    const times=Object.entries(profile.fetchedAt).filter(([key])=>names[key]&&!profile.stale?.[key]);
    if(times.length)body+='<details class="card fetch-times"><summary>Ultima lettura per sezione</summary>'+
      times.map(([key,when])=>'<p class="between"><b>'+esc(names[key])+'</b> '+esc(when)+'</p>').join("")+'</details>';
  }
  const stale = Object.entries(profile.stale || {});
  if (stale.length) {
    body =
      '<details class="card stale"><summary>Dati non aggiornati · ' +
      stale.length +
      "</summary>" +
      stale
        .map(
          ([key, when]) =>
            "<p>" + esc(names[key] || key) + " · " + esc(when) + "</p>"+
              (!profile.offline&&Object.values(tileReads).includes(key)?
                '<a class="action outline" href="cvplus://tile/'+key+'">Riprova · '+esc(names[key])+'</a>':""),
        )
        .join("") +
      "</details>" +
      body;
  }
  main.getAnimations?.().filter(a => a.id === "register-route").forEach(a => a.cancel());
  main.innerHTML = body;
  refineList(main,page);
  if(page==="today"){
    dailyIndex(main);
    toolUI.today(main,profile.identity,localDate(days[day]));
  }
  if(page==="preferences")toolUI.settings(main,false);
  addRegisterTools(main,page);
  const jump=main.querySelector(".month-jump input");
  if(jump)jump.oninput=()=>{
    if(jump.value && jump.validity.valid)jump.nextElementSibling.href="cvplus://month/"+jump.value.replace("-","");
    else jump.nextElementSibling.removeAttribute("href");
  };
  if(["materials","board","account"].includes(page))toolUI.files(main,profile,page);
  arrangeRegister(main,page);
  installSummary(main,page);
  if(page==="account"){
    const select=main.querySelector(".profile-switch");
    select.onclick=()=>{
      const dialog=document.createElement("dialog");
      dialog.className="filters-sheet detail-sheet";
      dialog.innerHTML='<h2>Scegli profilo</h2>'+accountCards()+'<button class="action">Chiudi</button>';
      dialog.querySelector("button").onclick=()=>dialog.dismiss();
      dialog.onclose=()=>dialog.remove();
      document.body.append(dialog);
      openPanel(dialog);
    };
    select.setAttribute("aria-haspopup","dialog");
  }
  if(page==="sync" || page==="account")localDataSummary(main);
  const remaining=main.querySelector(".more-grades");
  if(remaining)remaining.ontoggle=()=>{
    if(remaining.open && !remaining.querySelector(".grid"))
      remaining.insertAdjacentHTML("beforeend",'<div class="grid">'+
        items("grades",undefined,true,all.map((_,i)=>i).slice(4))+'</div>');
  };
  const tab = document.querySelector(".tabs .active");
  if (tab) tab.scrollIntoView({ inline: "center", block: "nearest" });
  moveStrip();
  const next = {
    page,
    depth: stack.length,
    day,
    index: pages.findIndex((p) => p[0] === stack[0]),
    tab: tab ? [...tab.parentNode.children].indexOf(tab) : -1,
  };
  const old = lastView;
  lastView = next;
  if (main.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const sameTabSet = old && old.depth === next.depth && old.tab >= 0 && next.tab >= 0;
    const horizontal =
      old && (old.day !== day || sameTabSet || old.index !== next.index);
    const direction = old
      ? Math.sign(
          day - old.day ||
            (sameTabSet ? next.tab - old.tab : 0) ||
            next.index - old.index ||
            next.depth - old.depth,
        )
      : 0;
    const effect = horizontal
      ? "translateX(" + direction * (sameTabSet ? 54 : 30) + "px)"
      : direction < 0
        ? "scale(1.025)"
        : "scale(.965)";
    if (!old || direction || page !== old.page) {
      main.animate(
        [
          { opacity: 0.18, transform: effect },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: sameTabSet ? 255 : direction < 0 ? 225 : 270,
          easing: "cubic-bezier(.2,0,0,1)",
          id: "register-route",
        },
      );
    }
  }
  if (!old || old.index !== next.index || (old.depth>1 && next.depth===1)) {
    document.querySelector("nav").innerHTML = pages
      .map(
        ([id, label, icon]) =>
          '<a href="#' +
          id +
          '" class="' +
          (stack[0] === id ? 'active" aria-current="page"' : '"') +
          '>' +
          schoolIcon(icon) +
          (toolUI.ctx().lang==="en" ? controlsEN[label]||label : label) +
          "</a>",
      )
      .join("");
    capsule(
      document.querySelector("nav"),
      pages.findIndex((p) => p[0] === stack[0]),
    );
  }
  main.setAttribute("aria-busy", "false");
  localizeControls(document);
  window.scrollTo(0, 0);
}
function liveBack() {
  const sheet = document.querySelector("dialog[open]");
  if (sheet) {
    sheet.dismiss();
    return true;
  }
  if(document.body.classList.contains("search-open")){
    document.querySelector(".toggle-search")?.click();
    return true;
  }
  if (stack.length === 1) return false;
  stack.pop();
  liveRender();
  window.scrollTo(0, scrollHistory.pop() || 0);
  return true;
}
function liveUpdate(data, updated) {
  document.querySelector("dialog")?.remove();
  if (profile?.identity !== data.identity) {
    stack = ["today"];
    groupByTeacher = false;
    scrollHistory.length = 0;
    period = "";
    day = 3;
  } else if (profile) {
    refreshGradeRoutes(profile.grades || [], data.grades || []);
  }
  if (profile?.month !== data.month || profile?.identity !== data.identity) selected = "";
  if (!profile || profile.identity !== data.identity || typeof data.layoutOrder==="string"){
    dashboardOrder = readOrder(data.layoutOrder);
    quickLinks=checkedLinks(data.quickLinks);
  }
  profile = data;
  time = updated;
  days = Array.from({ length: 10 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i - 3);
    return d;
  });
  while (stack.length > 1 && stack[stack.length - 1].includes("/") && !/^subject\/\d+$/.test(stack[stack.length - 1])) { stack.pop(); scrollHistory.pop(); }
  liveRender();
}
document.addEventListener("click", (event) => {
  if (event.target.closest(".edit-register")) return editDashboard();
  if (event.target.closest(".agenda-subject")) return agendaSubjects();
  if (event.target.closest(".strip-month")) return pickToday();
  const expand = event.target.closest(".read-homework");
  if (expand) {
    const open=expand.getAttribute("aria-expanded")!=="true";
    expand.setAttribute("aria-expanded",String(open));
    expand.textContent=open?"Mostra meno":"Vedi di più";
    expand.previousElementSibling.classList.toggle("show-description",open);
    return;
  }
  const search = event.target.closest(".toggle-search");
  if (search) {
    const active = document.body.classList.toggle("search-open");
    search.setAttribute("aria-expanded",String(active));
    const input = document.querySelector(".finder input");
    if(active) {
      window.scrollTo(0,0);
      // Leave space for the date range controls before Android opens its keyboard.
      if(!input)document.querySelector(".range-button")?.focus();
      else if(!/Android/.test(navigator.userAgent))input.focus({preventScroll:true});
    } else if(input) {
      input.value = "";
      const kind = document.querySelector(".agenda-kind");
      if(kind)kind.selectedIndex=0;
      document.querySelectorAll(".refine input").forEach(i=>{
        if(i.type==="checkbox")i.checked=false;
        else i.value="";
      });
      const filter = document.querySelector(".section-filter");
      if (filter && !["agenda","homework"].includes(document.body.dataset.screen)) filter.selectedIndex = 0;
      filterRows();
    }
    return;
  }
  if (event.target.closest(".group-folders")) {
    const active = document.body.classList.contains("search-open");
    const query = document.querySelector(".finder input")?.value;
    groupByTeacher = !groupByTeacher;
    liveRender();
    if (active) {
      document.querySelector(".toggle-search").click();
      document.querySelector(".finder input").value = query || "";
      filterRows();
    }
    return;
  }
  const monthPicker = event.target.closest(".pick-month");
  if (monthPicker) return pickMonth(monthPicker);
  const picker = event.target.closest(".pick-subject");
  if (picker) return pickSubject(picker);
  const date = event.target.closest("[data-date]");
  if (date) {
    selected = date.classList.contains("jump-today") ? date.dataset.date :
      date.dataset.date === selected ? "" : date.dataset.date;
    liveRender();
    return;
  }
  const button = event.target.closest("[data-day]");
  if (button) {
    day = Number(button.dataset.day);
    liveRender();
    return;
  }
  const a = event.target.closest('a[href^="#"]');
  if (!a) return;
  event.preventDefault();
  const target = a.hash.slice(1);
  if (
    /^(grades|agenda|lessons|homework|board|messages|absences|materials|reports|notes|teachers|payments|talks)\/\d+$/.test(
      target,
    ) &&
    typeof HTMLDialogElement !== "undefined"
  ) {
    detailsSheet(...target.split("/"));
    return;
  }
  if (target === "back") {
    document.body.classList.remove("search-open");
    liveBack();
    return;
  }
  if (a.closest("nav")) { stack = [target]; scrollHistory.length = 0; }
  else if (a.closest(".tabs")) stack[stack.length - 1] = target;
  else { scrollHistory.push(window.scrollY); stack.push(target); }
  liveRender();
});
let remembered = false;
function receive(base64, updated, theme, keep = false) {
  remembered = keep;
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const parsed = JSON.parse(new TextDecoder().decode(bytes));
  if(!profile || profile.identity!==parsed.identity)toolUI.setLanguage(parsed.language);
  initialTheme = theme;
  applyAppearance();
  document.querySelector(".refresh-success")?.remove();
  const refreshed=document.body.classList.contains("refreshing");
  pending(false);
  const changes=changedHomework(profile,parsed);
  const updatedStates=schoolUpdates(profile,parsed);
  liveUpdate(parsed, updated);
  homeworkNotice(changes);
  showSchoolUpdates(updatedStates);
  if (refreshed && !parsed.offline && !parsed.interrupted?.length && !parsed.partial?.length &&
      !Object.keys(parsed.stale || {}).length) showRefreshNotice();
  return true;
}
let loadingDelay;
function pending(active) {
  const main = document.querySelector("main");
  main.setAttribute("aria-busy", String(active));
  document.body.classList.toggle("refreshing", active);
  const indicator = document.querySelector(".refresh-indicator");
  document.querySelector(".pull-label").hidden = true;
  indicator.hidden = !active;
  clearTimeout(loadingDelay);
  toolUI.loading(false);
  document.querySelector(".progress-info")?.remove();
  // Avoid shifting content and starting extra animations on quick responses.
  if(active)loadingDelay=setTimeout(()=>{
    toolUI.loading(true);
    const info=document.createElement("div");
    info.className="progress-info";
    info.setAttribute("role","status");
    info.textContent="Aggiornamento del registro…";
    indicator.after(info);
  },350);
  indicator.style.removeProperty("transform");
}
function detailsSheet(key, id) {
  const record = profile[key][id];
  const sheet = document.createElement("dialog");
  sheet.className = "filters-sheet detail-sheet";
  sheet.innerHTML =
    '<div class="between"><b>' +
    esc(dateLabel(record[0])) +
    "</b><button>Chiudi</button></div>" +
    (key === "grades" ? gradeBadge(record) : "") +
    "<h2>" +
    esc(record[1]) +
    "</h2><small>" +
    esc(record[2]) +
    "</small><p>" +
    esc(record[3] || "Nessuna annotazione") +
    "</p>";
  if (
    !profile.offline &&
    ["materials", "board"].includes(key) &&
    Array.isArray(record[4])
  ) {
    record[4].forEach((file, index) => {
      const save = document.createElement("a");
      save.className = "card between";
      save.href = "cvplus://file/" + key + "/" + id + "/" + index;
      save.textContent = "Scarica · " + file[1];
      sheet.append(save);
    });
  }
  refineDetail(sheet,key,record);
  if (key === "grades") {
    const weight = Number.isFinite(record[8]) ? record[8] : null;
    const eligible = Number.isFinite(record[7]) && weight>0;
    const average = profile.averages && record[6] ? meanOf(profile.grades.filter(r=>
      r[1]===record[1] && r[6]===record[6])) : null;
    sheet.insertAdjacentHTML("beforeend",'<div class="grade-insight">'+
      (record[6]?'<b>'+esc(record[6])+'</b>':"")+
      (eligible ? '<p>Peso del voto · '+esc(weight)+'%</p>' :
        '<p>Escluso dalla media indicativa</p>')+
      (Number.isFinite(average)?'<p>Media della materia nel periodo · <b>'+average.toFixed(2).replace(".",",")+'</b></p>':"")+
      '</div>');
  }
  if (key === "lessons") {
    const recap = document.createElement("button");
    recap.className = "action recap";
    recap.textContent = "Riepilogo della materia";
    recap.onclick = () => {
      sheet.close();
      sheet.remove();
      lessonSummary(id);
    };
    sheet.append(recap);
  }
  if (key === "payments" && (record[4] || record[5])) {
    sheet.querySelector("p").innerHTML =
      (record[4] ? "Importo · " + esc(record[4]) : "") +
      (record[5] ? "<br>Versato · " + esc(record[5]) : "") +
      (record[6] ? "<br>Scaduto" : "");
  }
  additionalFields(sheet,key,record);
  serviceDetails(sheet,key,record);
  if (["messages", "board","payments"].includes(key))
    sheet.insertAdjacentHTML("beforeend", portalLink());
  sheet.querySelector("button").onclick = () => sheet.dismiss();
  sheet.onclose = () => sheet.remove();
  document.body.append(sheet);
  localizeControls(sheet);
  openPanel(sheet);
}
function pickToday() {
  const panel=document.createElement("dialog");
  panel.className="filters-sheet school-calendar";
  const content=document.createElement("div");
  panel.append(content);
  panel.setAttribute("aria-label","Seleziona data");
  let choice=day;
  const monthOf = date => new Date(date.getFullYear(),date.getMonth(),1);
  let month=monthOf(days[day]);
  function draw() {
    const year=month.getFullYear(), m=month.getMonth();
    const label=italianDate(month,"yearMonth",{month:"long",year:"numeric"});
    const count=new Date(year,m+1,0).getDate();
    const caption=italianDate(days[choice],"pickedDay",{weekday:"short",day:"numeric",month:"short"});
    const first=monthOf(days[0]), last=monthOf(days[days.length-1]);
    content.innerHTML='<small>Seleziona data</small><h2>'+esc(caption)+'</h2>'+
      '<div class="between"><b>'+esc(label)+'</b><div>'+
      '<button data-shift="-1" aria-label="Mese precedente" '+(month<=first?"disabled":"")+'>‹</button>'+
      '<button data-shift="1" aria-label="Mese seguente" '+(month>=last?"disabled":"")+'>›</button></div></div>'+
      '<div class="month-grid">'+[..."LMMGVSD"].map(d=>'<small>'+d+'</small>').join("")+
      '<span></span>'.repeat((month.getDay()+6)%7)+
      Array.from({length:count},(_,i)=>{
        const date=localDate(new Date(year,m,i+1));
        const idx=days.findIndex(d=>localDate(d)===date);
        return '<button data-choice="'+idx+'" aria-pressed="'+(idx===choice)+'" '+
          (idx<0?"disabled":"")+'>'+(i+1)+'</button>';
      }).join("")+'</div><p class="small">Per le altre date consulta Agenda.</p>'+
      '<div class="calendar-actions"><button data-cancel>Annulla</button><button data-apply>OK</button></div>';
  }
  content.onclick=e=>{
    const button=e.target.closest("button");
    if (!button || button.disabled) return;
    if (button.hasAttribute("data-cancel")) return panel.dismiss();
    if (button.hasAttribute("data-apply")) {
      day=choice;
      panel.dismiss();
      liveRender();
      return;
    }
    if (button.dataset.shift) month=new Date(month.getFullYear(),month.getMonth()+Number(button.dataset.shift),1);
    else choice=Number(button.dataset.choice);
    draw();
  };
  draw();
  panel.onclose=()=>panel.remove();
  document.body.append(panel);
  openPanel(panel);
}
function pickMonth(button) {
  const workMonths = [...new Set(profile.homework.map(r => r[0].slice(0,7))
    .filter(m => /^\d{4}-(0[1-9]|1[0-2])$/.test(m)))].sort();
  const panel = document.createElement("dialog");
  panel.className = "filters-sheet month-sheet";
  panel.setAttribute("aria-label","Mese");
  panel.innerHTML = '<h3>Mese</h3>' + ["", ...workMonths].map(month => {
    const label = month ? italianDate(new Date(month+"-01T12:00:00"), "yearMonth",
      {month:"long",year:"numeric"}) : "Tutti i mesi";
    return '<button data-month="' + month + '" aria-pressed="' +
      ((button.dataset.month || "") === month) + '">' + schoolIcon("calendar") +
      '<span>' + esc(label) + '</span></button>';
  }).join("");
  panel.addEventListener("click", e => {
    const choice = e.target.closest("[data-month]");
    if (!choice) return;
    button.dataset.month = choice.dataset.month;
    button.querySelector("span").textContent = choice.querySelector("span").textContent;
    filterRows();
    panel.dismiss();
  });
  panel.onclose = () => panel.remove();
  document.body.append(panel);
  openPanel(panel);
}
function pickSubject(button) {
  const names = [...new Set(profile.homework.map(row => row[1]))].sort((a,b) => a.localeCompare(b,"it"));
  const sheet = document.createElement("dialog");
  sheet.className = "filters-sheet subject-picker";
  sheet.setAttribute("aria-label","Filtra per materia");
  sheet.innerHTML = '<h3>Materia</h3>' + ["Tutte le materie",...names].map((name,i) =>
    '<label class="between">' + esc(name) + '<input type="radio" name="subject" value="' +
    i + '"' + ((button.dataset.subject || "") === (i ? name : "") ? " checked" : "") +
    '></label>').join("") + '<div class="between"><button>Annulla</button>' +
    '<button class="action">Conferma</button></div>';
  sheet.querySelector("button").onclick = () => sheet.dismiss();
  sheet.querySelector(".action").onclick = () => {
    const value = Number(sheet.querySelector("input:checked").value);
    button.dataset.subject = names[value-1] || "";
    button.querySelector("span").textContent = button.dataset.subject || "Materia";
    filterRows();
    sheet.dismiss();
  };
  sheet.onclose = () => sheet.remove();
  document.body.append(sheet);
  localizeControls(sheet);
  openPanel(sheet);
}
// Rendered rows own their index. A refresh or a profile switch drops the nodes.
const searchText=new WeakMap();
function matchesSearch(row,record,query){
  if(!query)return true;
  if(!searchText.has(row)){
    searchText.set(row,[row.textContent,record[3],record[0]?dateLabel(record[0]):""].join(" ").toLocaleLowerCase("it"));
  }
  return searchText.get(row).includes(query);
}
function filterRows() {
  const extraMatch=extraPredicate();
  const month = document.querySelector(".pick-month")?.dataset.month;
  const subject = document.querySelector(".pick-subject")?.dataset.subject;
  const dropdown = document.querySelector(".section-filter");
  const idx = dropdown?.selectedIndex || 0;
  const kind=document.querySelector(".agenda-kind")?.value;
  const subjectLabel=document.querySelector(".agenda-subject span");
  if(subjectLabel) subjectLabel.textContent=dropdown.selectedOptions[0].textContent;
  const query = (document.querySelector('main input[type="search"]')?.value||"").trim()
    .toLocaleLowerCase("it");
  const status=document.querySelector(".meeting-status");
  const meetingKind=document.querySelector(".meeting-kind")?.value;
  const activeOnly=document.querySelector("#active-only")?.checked;
  const rows = [...document.querySelectorAll("main .row")];
  for (const row of rows) {
    const [key, id] = row.hash.slice(1).split("/");
    const r = profile[key][id];
    let match = true;
    if (idx && document.body.dataset.screen === "agenda") {
      match = r[1] === dropdown.selectedOptions[0].textContent;
    } else if (idx) {
      if (key === "board") match = [true, r[6], r[4]?.length, r[7]][idx];
      if (key === "homework") match = idx === 1 ? !r[5] : r[5];
      if (key === "absences")
        match = [
          true,
          r[2].includes("Da giustificare"),
          r[1].startsWith("Ritardo"),
          r[1].startsWith("Uscita"),
        ][idx];
      if (key === "grades" || key === "lessons")
        match = r[1] === dropdown.selectedOptions[0].textContent;
    }

    if(key==="talks"&&meetingKind&&meetingKind!==r[4])match=false;
    if (key==="talks" && status?.selectedIndex>0 && status.value!==(r[5]||"Stato non indicato"))match=false;
    if (kind && key!==kind) match=false;
    if (key === "homework" && month && !r[0].startsWith(month)) match = false;
    if (key === "homework" && subject && r[1] !== subject) match = false;
    if (key === "board" && activeOnly && r[7] === false)
      match = false;
    const hidden=!match || !extraMatch(row,r) || !matchesSearch(row,r,query);
    if(row.hidden!==hidden)row.hidden=hidden;
  }
  for (const section of document.querySelectorAll(".agenda-rail section, .event-group"))
    section.hidden = !section.querySelector(".row:not([hidden])");
  for (const folder of document.querySelectorAll(".material-folder")) {
    folder.hidden = !folder.querySelector(".row:not([hidden])");
    if (query && !folder.hidden) folder.open = true;
  }
  updateResultCount();
  refreshSummary();
  const message=document.querySelector(".no-match");
  if(message)message.hidden=rows.some((r) => !r.hidden);
}
document.addEventListener("input", (e) => {
  if (e.target.matches('main .finder input[type="search"]')) filterRows();
});
document.addEventListener("change", (e) => {
  if (e.target.matches(".section-filter, .agenda-kind, #active-only")) filterRows();
});

// Android owns the refresh request. Mirror its 100 dp pull threshold visually.
let origin;
document.addEventListener(
  "touchstart",
  (e) => {
    origin =
      window.scrollY === 0 &&
      e.touches.length === 1 &&
      !e.target.closest("dialog,nav") &&
      !document.body.classList.contains("refreshing")
        ? e.touches[0]
        : null;
  },
  { passive: true },
);
document.addEventListener(
  "touchmove",
  (e) => {
    if (!origin || !e.touches.length) return;
    const dy = e.touches[0].clientY - origin.clientY;
    const progress = Math.max(0, Math.min(1, dy / 100));
    const label = document.querySelector(".pull-label");
    label.textContent = progress === 1 ? "Rilascia per aggiornare" : "Trascina per aggiornare";
    const icon = document.querySelector(".refresh-indicator");
    icon.hidden =
      dy < 12 || Math.abs(e.touches[0].clientX - origin.clientX) > 55;
    label.hidden = icon.hidden;
    if (!icon.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      icon.style.transform =
        "translateY(" +
        (progress - 1) * 52 +
        "px) rotate(" +
        progress * 270 +
        "deg)";
  },
  { passive: true },
);
for (const event of ["touchend", "touchcancel"])
  document.addEventListener(event, () => {
    origin = null;
    document.querySelector(".pull-label").hidden = true;
    if (!document.body.classList.contains("refreshing"))
      document.querySelector(".refresh-indicator").hidden = true;
  });
