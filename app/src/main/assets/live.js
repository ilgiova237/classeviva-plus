// Only trusted markup and local SVGs go into templates. Portal values are text.
const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const pages = [
  ["today", "Oggi", "calendar"],
  ["didactics", "Didattica", "graduation-cap"],
  ["register", "Registro", "notebook-tabs"],
  ["agenda", "Agenda", "calendar-days"],
  ["menu", "Menu", "menu"],
];
let profile,
  time,
  days,
  day = 0,
  stack = ["register"];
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
function link(target, label) {
  return (
    '<a class="card between" href="#' +
    target +
    '"><b>' +
    esc(label) +
    "</b>" +
    arrow +
    "</a>"
  );
}
function items(key, filter = () => true, mini = false) {
  const rows = profile[key];
  if (!rows) return '<p class="small">Sezione non disponibile.</p>';
  return (
    rows
      .map((row, i) => {
        if (!filter(row, i)) return "";
        const grade = key === "grades";
        const href = "#" + key + "/" + i;
        if (mini)
          return (
            '<a class="flex summary" href="' +
            href +
            '">' +
            gradeBadge(row, true) +
            "<b>" +
            esc(row[1].toUpperCase()) +
            "</b></a>"
          );
        return (
          '<a class="row" href="' +
          href +
          '">' +
          (grade ? gradeBadge(row) : "") +
          "<div><b>" +
          esc(row[1]) +
          "</b><small>" +
          schoolIcon("calendar") +
          " " +
          esc(dateLabel(row[0])) +
          " " +
          esc(row[2]) +
          "</small>" +
          (grade ? "" : "<p>" + esc(row[3]) + "</p>") +
          "</div>" +
          schoolIcon("chevron-right") +
          "</a>"
        );
      })
      .join("") || '<p class="small">Nessun elemento nel periodo.</p>'
  );
}
function liveRender() {
  const [page, num] = stack[stack.length - 1].split("/");
  const all = profile.grades || [];
  const subjects = [...new Set(all.map((g) => g[1]))];
  const latest =
    '<article class="card"><a href="#grades"><h3>Valutazioni ' +
    arrow +
    '</h3></a><div class="grid">' +
    items("grades", (_, i) => i < 4, true) +
    "</div></article>";
  let title =
      pages.find((p) => p[0] === page)?.[1] ||
      (page === "lessons" ? "Lezioni" : "Valutazioni"),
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
    more =
      '<div class="days">' +
      days
        .map(
          (d, i) =>
            '<button data-day="' +
            i +
            '" class="' +
            (i === day ? "chosen" : "") +
            '">' +
            d.toLocaleDateString("it-IT", { weekday: "short" }) +
            "<b>" +
            d.getDate() +
            "</b></button>",
        )
        .join("") +
      "</div>";
    const same = (r) =>
      dateLabel(r[0]) ===
      days[day].toLocaleDateString("it-IT", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    body =
      "<h2>" +
      days[day].toLocaleDateString("it-IT", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }) +
      "</h2><h3>Agenda</h3>" +
      items("agenda", same) +
      "<h3>Lezioni</h3>" +
      items("lessons", same) +
      latest;
  } else if (page === "didactics") {
    body =
      '<div class="grid">' +
      link("lessons", "Lezioni") +
      link("agenda", "Agenda") +
      "</div><h2>Materie</h2>" +
      (subjects.map((s, i) => link("subject/" + i, s)).join("") ||
        '<p class="small">Nessuna materia con voti disponibili.</p>');
  } else if (page === "register") {
    body =
      latest +
      '<div class="grid">' +
      link("agenda", "Agenda") +
      link("lessons", "Lezioni") +
      link("subjects", "Materie") +
      link("today", "Oggi") +
      "</div>" +
      "<h2>In agenda</h2>" +
      items("agenda", (_, i) => i < 2) +
      "<h2>Lezioni della settimana</h2>" +
      items("lessons", (_, i) => i < 2);
  } else if (page === "menu") {
    body =
      '<article class="card"><h3>' +
      esc(profile.profile) +
      "</h3>Registro personale</article>" +
      link("grades", "Valutazioni") +
      link("agenda", "Agenda") +
      link("lessons", "Lezioni") +
      '<a class="action" href="cvplus://exit">Esci e rimuovi la sessione</a>';
  } else if (page === "grades" || page === "subjects") {
    more =
      '<div class="tabs"><a href="#grades" class="' +
      (page === "grades" ? "active" : "") +
      '">Ultime valutazioni</a><a href="#subjects" class="' +
      (page === "subjects" ? "active" : "") +
      '">Materie</a></div>';
    body =
      page === "subjects" && subjects.length
        ? subjects.map((s, i) => link("subject/" + i, s)).join("")
        : items("grades");
  } else if (page === "subject") {
    body =
      "<h2>" +
      esc(subjects[num]) +
      "</h2>" +
      items("grades", (r) => r[1] === subjects[num]);
  } else body = "<h3>Oggi e prossimi 6 giorni</h3>" + items(page);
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
    '</div><a href="cvplus://refresh">Aggiorna</a>' +
    (remembered
      ? '<a href="cvplus://close">Chiudi</a>'
      : '<a href="cvplus://exit">Esci</a>') +
    '</div><div class="account">' +
    esc(profile.profile) +
    " · " +
    esc(time) +
    "</div>" +
    more;
  const main = document.querySelector("main");
  if (
    ["grades", "lessons", "agenda", "subject"].includes(page) &&
    body.includes('class="row"')
  ) {
    body =
      '<label class="finder">' +
      schoolIcon("search") +
      '<input type="search" aria-label="Cerca" placeholder="Cerca"></label><p hidden class="no-match">Nessun risultato</p>' +
      body;
  }
  main.innerHTML = body;
  if (main.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    main.animate(
      [
        { opacity: 0.25, transform: "translateY(12px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 225, easing: "ease-out" },
    );
  document.querySelector("nav").innerHTML = pages
    .map(
      ([id, label, icon]) =>
        '<a href="#' +
        id +
        '" class="' +
        (stack[0] === id ? "active" : "") +
        '">' +
        schoolIcon(icon) +
        label +
        "</a>",
    )
    .join("");
  capsule(
    document.querySelector("nav"),
    pages.findIndex((p) => p[0] === stack[0]),
  );
  document.querySelector("main").setAttribute("aria-busy", "false");
  window.scrollTo(0, 0);
}
function liveBack() {
  const sheet = document.querySelector("dialog[open]");
  if (sheet) {
    sheet.close();
    return true;
  }
  if (stack.length === 1) return false;
  stack.pop();
  liveRender();
  return true;
}
function liveUpdate(data, updated) {
  document.querySelector("dialog")?.remove();
  profile = data;
  time = updated;
  days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });
  while (stack.length > 1 && stack[stack.length - 1].includes("/")) stack.pop();
  liveRender();
}
document.addEventListener("click", (event) => {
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
    /^(grades|agenda|lessons)\/\d+$/.test(target) &&
    typeof HTMLDialogElement !== "undefined"
  ) {
    detailsSheet(...target.split("/"));
    return;
  }
  if (target === "back") {
    liveBack();
    return;
  }
  if (a.closest("nav")) stack = [target];
  else if (a.closest(".tabs")) stack[stack.length - 1] = target;
  else stack.push(target);
  liveRender();
});
let remembered = false;
function receive(base64, updated, theme, keep = false) {
  remembered = keep;
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const parsed = JSON.parse(new TextDecoder().decode(bytes));
  document.documentElement.dataset.appearance = theme;
  pending(false);
  liveUpdate(parsed, updated);
  return true;
}
function pending(active) {
  const main = document.querySelector("main");
  main.setAttribute("aria-busy", String(active));
  document.body.classList.toggle("refreshing", active);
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
  sheet.querySelector("button").onclick = () => sheet.close();
  sheet.onclose = () => sheet.remove();
  document.body.append(sheet);
  sheet.showModal();
}
document.addEventListener("input", (e) => {
  if (e.target.type !== "search") return;
  const query = e.target.value.trim().toLocaleLowerCase("it");
  const rows = [...document.querySelectorAll("main .row")];
  for (const row of rows)
    row.hidden = !row.textContent.toLocaleLowerCase("it").includes(query);
  document.querySelector(".no-match").hidden = rows.some((r) => !r.hidden);
});
