const $ = (s) => document.querySelector(s);
const icon = schoolIcon;
const arrow = `<span class="arrow">${icon("arrow-right")}</span>`;
const nav = [
  ["oggi", "Oggi", "calendar"],
  ["didattica", "Didattica", "graduation-cap"],
  ["registro", "Registro", "notebook-tabs"],
  ["shop", "Shop", "shopping-bag"],
  ["menu", "Menu", "menu"],
];
const marks = [
  ["Italiano", 7.75, 30, "Analisi del testo"],
  ["Italiano", 8.75, 28, "La poesia del Duecento"],
  ["Italiano", 6, 25, "Comprensione del testo"],
  ["Matematica", 4.75, 24, "Equazioni"],
  ["Inglese", 6, 21, "Reading"],
  ["Storia", 8, 17, "Il Medioevo"],
  ["Matematica", 4, 15, "Polinomi"],
  ["Inglese", 7.5, 14, "Grammar"],
  ["Storia", 9, 11, "I comuni"],
  ["Scienze", 6, 10, "La cellula"],
  ["Fisica", 7, 8, "Le forze"],
  ["Fisica", 6, 4, "Il moto"],
];
const events = [
  ["A", 7],
  ["A", 17],
  ["U", 23],
  ["A", 25],
  ["A", 29],
  ["R", 30, true],
];
const types = {
  A: "Assenze",
  R: "Ritardi",
  P: "Assenze Parziali",
  U: "Uscite",
};
const subjects = [...new Set(marks.map((m) => m[0]))];
const avg = (ms) =>
  ms.length
    ? (ms.reduce((s, m) => s + m[1], 0) / ms.length)
        .toFixed(1)
        .replace(".", ",")
    : "0";
const count = (ms) =>
  ms.length + (ms.length === 1 ? " valutazione" : " valutazioni");
const badge = ([, v], mini = false) =>
  `<span class="badge ${v < 6 ? "bad" : ""} ${mini ? "mini" : ""}">${v % 1 === 0.75 ? Math.ceil(v) + "-" : String(v).replace(".", ",")}</span>`;
const card = (url, label) =>
  `<a class="card between" href="#${url}"><b>${label}</b>${arrow}</a>`;
const ring = (ms, caption = "") =>
  `<div class="ring" style="${Number(avg(ms).replace(",", ".")) < 6 ? "border-color:var(--red)" : ""}">${avg(ms)}${caption}</div>`;
const gradeRow = (m) =>
  `<a class="row" href="#voto/${marks.indexOf(m)}">${badge(m)}<div><b>${m[0].toUpperCase()}</b><br><small>${icon("calendar")} ${m[2]}/10/24 · Scritto/Grafico<br>1° Quadrimestre</small></div>${icon("chevron-right")}</a>`;
const eventBadge = (t) => `<span class="badge mini event ${t}">${t}</span>`;
const tasks = {
  28: ["Italiano", "Leggere il canto III della Divina Commedia."],
  29: ["Inglese", "Unit 3, esercizi 4 e 5."],
  30: [
    "Matematica",
    "Sezione 1: Aritmetica e Algebra",
    "Numeri Razionali",
    "Esercizi 12, 13 e 14 a pagina 52.",
  ],
  31: ["Storia", "Ripassare il capitolo sui comuni italiani."],
};
const lessons = [
  [
    31,
    "08:30 – 09:30",
    "Storia",
    "Il comune medievale",
    "Confronto fra i comuni italiani e il sistema feudale.",
  ],
  [
    30,
    "09:30 – 10:30",
    "Inglese",
    "Present perfect",
    "Uso di already, just e yet in brevi dialoghi.",
  ],
  [
    30,
    "07:30 – 08:30",
    "Matematica",
    "Numeri razionali",
    "Frazioni equivalenti e confronto sulla retta numerica.",
  ],
  [
    28,
    "08:30 – 09:30",
    "Italiano",
    "La porta dell’Inferno",
    "Lettura e commento dei versi iniziali del canto III.",
  ],
];
const teachers = {
  Matematica: "ROSSI MARIA",
  Italiano: "BIANCHI PAOLO",
  Inglese: "VERDI ANNA",
  Storia: "BIANCHI PAOLO",
};
const homework = (d) =>
  tasks[d]
    ? `<article class="card"><h3>${tasks[d][0].toUpperCase()}</h3><small>${icon("user-round")} ${teachers[tasks[d][0]]} &nbsp; ${icon("clock")} 07:30 - 08:30</small><hr>${tasks[d].slice(1, 3).join("<br>")}${tasks[d][3] ? `<details><summary class="small">${icon("chevron-down")} Vedi di più</summary>${tasks[d][3]}</details>` : ""}<button class="task-toggle" data-task="${d}" aria-pressed="${demo.get("task" + d)}">${demo.get("task" + d) ? icon("check-circle") + " Svolto" : icon("circle") + " Segna come svolto"}</button></article>`
    : `<div class="card empty-tile">${icon("list-checks")}Nessun compito assegnato</div>`;
// Keep filters and day changes in the current Android back-stack entry.
function navigate(hash, replace = false) {
  if (hash === location.hash) return;
  if (replace) {
    history.replaceState(history.state, "", hash);
  } else {
    history.replaceState(
      {
        ...history.state,
        scroll: window.scrollY,
        rail: $(".carousel")?.scrollLeft || 0,
      },
      "",
    );
    history.pushState({ from: location.hash || "#oggi" }, "", hash);
  }
  render();
}
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
// Animate only navigation, keeping scroll restoration and local updates synchronous.
let previousRoute;
function motionState() {
  const pos = (query) =>
    Array.from(document.querySelectorAll(query)).findIndex((el) =>
      el.classList.contains("active"),
    );
  return {
    route: location.hash || "#oggi",
    tab: pos(".tabs a"),
    day: Number($(".days .active")?.dataset.day),
    nav: pos("nav a"),
    from: history.state?.from,
  };
}
function transitionPage() {
  const old = previousRoute,
    now = (previousRoute = motionState());
  if (
    !old ||
    old.route === now.route ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const play = (el, from, duration = 250) => {
    if (!el?.animate || !el.getAnimations) return;
    el.getAnimations()
      .filter((a) => a.id === "route")
      .forEach((a) => a.cancel());
    el.animate([from, { transform: "none", opacity: 1 }], {
      id: "route",
      duration,
      easing: "cubic-bezier(.2,0,0,1)",
    });
  };
  const same = old.route.split("/")[0] === now.route.split("/")[0];
  const dayChange =
    same && Number.isFinite(now.day) && Number.isFinite(old.day);
  const tabChange = same && now.tab >= 0 && old.tab >= 0;
  const rootChange = old.nav >= 0 && now.nav >= 0;
  const direction = dayChange
    ? now.day - old.day
    : tabChange
      ? now.tab - old.tab
      : rootChange
        ? now.nav - old.nav
        : old.from === now.route
          ? -1
          : 1;
  const x =
    Math.sign(direction) * (dayChange || tabChange ? 38 : rootChange ? 16 : 54);
  play($("main"), { opacity: 0.14, transform: "translateX(" + x + "px)" });
  if (dayChange) play($(".days .active b"), { transform: "scale(.74)" }, 190);
  else if (tabChange)
    play($(".tabs .active"), { transform: "scale(.92)", opacity: 0.4 }, 180);
  else
    play($("header .title"), {
      opacity: 0.2,
      transform: "translateX(" + x / 2 + "px)",
    });
  if (now.nav !== old.nav)
    document.querySelectorAll("nav .active svg").forEach(el =>
      play(el, { transform: "translateY(3px) scale(.8)" }, 210));
}
function render() {
  const [page, arg] = location.hash.slice(1).split("/");
  const id = arg || "0";
  let title = "",
    body = "",
    parent = "",
    tabs = [],
    section = "registro",
    custom = "";
  const other = otherScreen(page, id);
  if (other) {
    ({ title, body, parent, tabs } = other);
  } else
    switch (page) {
      case "registro":
        title = `Registro<a class="customize" aria-label="Personalizza il registro" href="#personalizza">${icon("pen-line")}</a>`;
        body = registry(
          `<article class="card"><a href="#voti/materie" class="flex" style="justify-content:space-around">${ring(marks, "<small>Media</small>")}<div class="center" style="width:46%"><div class="pill">${avg(marks)}</div><small>1° Quadrimestre</small><div class="pill muted">0</div><small>2° Quadrimestre</small></div></a><hr><a href="#voti"><h3>Valutazioni ${arrow}</h3></a><div class="grid last-grades">${marks
            .slice(0, 4)
            .map(
              (m, i) =>
                `<a class="flex" href="#voto/${i}">${badge(m, true)}<b style="font-size:11px">${m[0].toUpperCase()}</b></a>`,
            )
            .join("")}</div></article>`,
          `<a href="#assenze" class="card"><h3>Assenze ${arrow}</h3><div class="grid totals">${Object.keys(
            types,
          )
            .map((t) => {
              const es = events.filter((e) => e[0] === t);
              return `<div class="flex"><span class="badge mini event ${t}">${es.length}</span><div><b>${types[t]}</b><br><small>${es.filter((e) => !e[2]).length} da giustificare</small></div></div>`;
            })
            .join("")}</div></a>`,
          `<div class="grid">${card("colloqui", "Colloqui")}${card("agenda", "Agenda")}${card("bacheca", "Bacheca")}${card("lezioni", "Lezioni")}${card("note", "Note")}${card("compiti", "Compiti")}</div>`,
        );
        break;
      case "personalizza":
        title = "Personalizza il registro";
        parent = "registro";
        body = configure();
        break;
      case "compiti":
        title = "Compiti";
        parent = "didattica";
        tabs = [
          ["0", "Tutti"],
          ["todo", "Da svolgere"],
          ["done", "Svolti"],
        ];
        body = taskList(id);
        break;
      case "note":
        title = "Note";
        parent = "registro";
        tabs = [
          ["0", "Annotazioni"],
          ["disciplinari", "Note disciplinari"],
        ];
        body = noteView(id);
        break;
      case "voti":
        title = "Valutazioni";
        parent = "registro";
        tabs = [
          ["0", "Ultime valutazioni"],
          ["materie", "Materie"],
          ["1", "1° Quadrimestre"],
          ["2", "2° Quadrimestre"],
        ];
        body =
          id === "materie"
            ? `<div class="card overall"><div class="between"><div><h3>Media voti generale</h3>${count(marks)}</div>${ring(marks)}</div><hr><div class="grid">${[marks, []].map((ms, i) => `<a href="#voti/${i + 1}">${i + 1}° Quadrimestre<br><small>${count(ms)}</small><div class="pill">${avg(ms)}</div></a>`).join("")}</div></div><div class="grid subjects">${subjects
                .map((s, i) => {
                  const ms = marks.filter((m) => m[0] === s);
                  return `<a class="card" href="#materia/${i}"><div class="between"><b>${s}</b>${arrow}</div><small>${count(ms)}</small>${ring(ms)}</a>`;
                })
                .join("")}</div>`
            : id === "2"
              ? `<div class="card empty-tile">${icon("notebook-tabs")}Nessuna valutazione</div>`
              : marks.map(gradeRow).join("");
        body += entry("medie", "Media e medie periodali", "chart-column");
        break;
      case "materia":
        title = subjects[id] || "Materia";
        parent = "voti/materie";
        body = marks
          .filter((m) => m[0] === title)
          .map(gradeRow)
          .join("");
        break;
      case "voto": {
        const m = marks[id] || marks[0];
        title = "Dettaglio valutazione";
        parent = "voti";
        body = `<article class="card grade-detail">${badge(m)}<h2>${m[0]}</h2><small>${icon("calendar")} ${m[2]} ottobre 2024 · Scritto/Grafico</small><p>1° Quadrimestre</p><hr><b>${m[3]}</b><p class="small">${teachers[m[0]] || ""}</p></article>`;
        break;
      }
      case "assenze":
        title = "Assenze & Libretto Web";
        parent = "registro";
        tabs = [
          ["0", "Assenze"],
          ["stat", "Statistiche"],
          ["libretto", "Libretto Web"],
        ];
        body =
          id === "stat"
            ? absenceStats()
            : id === "libretto"
              ? booklet()
              : [false, true]
                  .map(
                    (ok) =>
                      `<h2>${ok ? "Giustificata" : "Da Giustificare"}</h2>` +
                      events
                        .filter((e) => !!e[2] === ok)
                        .map(
                          ([t, d]) =>
                            `<div class="row absence">${eventBadge(t)}<div>${d} ottobre 2024${t === "R" ? "<br><small>Ritardo Breve</small>" : ""}</div><span class="status ${ok ? "ok" : ""}">${ok ? "Giustificato" : "Non Giustificato"} ${icon(ok ? "check" : "circle-alert")}</span></div>`,
                        )
                        .join(""),
                  )
                  .join("");
        break;
      case "menu":
        section = "menu";
        title = "Menu";
        body = menuPage();
        break;
      case "impostazioni":
        title = "Impostazioni";
        parent = "menu";
        section = "menu";
        body = preferences() + preferencesLinks();
        break;
      case "profilo":
        title = "Profilo";
        section = "menu";
        parent = "menu";
        body = profile();
        break;
      case "agenda":
        title = "Agenda";
        parent = "registro";
        tabs = [
          ["0", "Tutto"],
          ["Compiti", "Compiti"],
          ["Verifica", "Verifiche"],
          ["Evento", "Eventi"],
        ];
        body = searchBox("Agenda") + agendaView(id);
        break;
      case "didattica":
        title = "Didattica";
        section = page;
        body =
          card("compiti", "Compiti") +
          card("agenda", "Agenda") +
          card("lezioni", "Lezioni") +
          card("materiali", "Materiale didattico");
        break;
      case "materiali":
        title = "Materiale didattico";
        parent = "didattica";
        tabs = [
          ["0", "Materiali"],
          ["cartelle", "Cartelle"],
        ];
        body = id === "cartelle" ? folderView() : materialView();
        break;
      case "lezioni":
        title = "Lezioni";
        parent = "didattica";
        body =
          searchBox("Lezioni") + '<div class="timeline">' +
          lessons
            .map(
              ([day, time, subject, topic, description]) =>
                `<details class="card lesson"><summary><small>${day} ottobre 2024 · ${time}</small><div class="between"><b>${subject}</b>${icon("chevron-down")}</div>${topic}</summary><hr><small>${icon("user-round")} ${teachers[subject]}</small><p>${description}</p></details>`,
            )
            .join("") + "</div>";
        break;
      case "shop":
        title = "Shop";
        section = page;
        tabs = [
          ["0", "Obbligatori"],
          ["uso", "Già in uso"],
          ["carrello", "Carrello"],
        ];
        body = shop(id);
        break;
      case "colloqui":
        title = "Colloqui";
        parent = "registro";
        tabs = [
          ["0", "Prenota"],
          ["prenotati", "Colloqui prenotati"],
        ];
        tabs.push(["generali", "Generali"]);
        body =
          id === "generali" ? schoolWide() : appointments(id === "prenotati");
        if (id === "prenotati" && demo.get("overall")) {
          body =
            body.replace(
              '<div class="card">Nessun colloquio prenotato</div>',
              "",
            ) + schoolWide();
        }
        break;
      case "bacheca":
        title = "Bacheca";
        parent = "registro";
        tabs = [
          ["0", "Scuola"],
          ["ministero", "Ministeriale"],
          ["evoluta", "Evoluta"],
        ];
        body =
          searchBox("Bacheca") +
          (id === "ministero"
            ? schoolBoard(0)
            : id === "evoluta"
              ? schoolBoard(1)
              : board());
        break;
      case "avviso":
        title = "Comunicazione";
        parent = "bacheca";
        body =
          notice(id) +
          (id === "42"
            ? entry(
                "allegato/42",
                "Programma della visita",
                "file-text",
                "Allegato",
              )
            : "");
        break;
      default: {
        section = "oggi";
        const selected =
          Number.isInteger(+id) && +id >= 1 && +id <= 365 ? +id : 30;
        const date = new Date(2024, 9, selected);
        const days = Array.from(
          { length: 7 },
          (_, i) => selected - date.getDay() + i,
        );
        const d = selected;
        custom = `<div class="between"><div><div class="logo" aria-label="ClasseViva+"><span aria-hidden="true">&#xe902;</span>+</div><div class="month">${date.toLocaleDateString("it-IT", { month: "long", year: "numeric" })} · Demo</div></div><div class="flex"><a href="#registro" aria-label="Registro">${icon("book-user")}</a><a href="#agenda" aria-label="Agenda">${icon("calendar-days")}</a><a href="#profilo" aria-label="Profilo"><span class="avatar">AL</span></a></div></div><div class="days">${days.map((n, i) => `<button data-day="${n}" ${n < 1 || n > 365 ? "disabled" : ""} class="${n === d ? "active" : ""}">${["dom", "lun", "mar", "mer", "gio", "ven", "sab"][i]}<b>${new Date(2024, 9, n).getDate()}</b></button>`).join("")}</div>`;
        const ev = events.find((e) => e[1] === d);
        body =
          (ev
            ? `<a class="card warning ${ev[0]}" href="#assenze"><div class="between"><b>${d === 30 ? "Ritardo" : d === 23 ? "Uscita" : "Assenza"}</b>${icon("circle-alert")}</div><small>${icon("pen-line")} ${ev[2] ? "Giustificato" : "Da giustificare"}</small><hr>${d === 30 ? "Ritardo Breve" : d === 23 ? "Uscita anticipata" : "Assenza giornaliera"}</a>`
            : "") +
          `<div class="between"><h2>Compiti</h2><a class="small" href="#compiti">Vedi Tutti</a></div>${homework(d)}<div class="between"><h2>Valutazioni</h2><a class="small" href="#voti">Vedi Tutti</a></div><div class="carousel">${marks
            .filter((m) => m[2] <= d)
            .slice(0, 6)
            .map(
              (m) =>
                `<a class="card" href="#voto/${marks.indexOf(m)}">${badge(m)}<h3>${m[0].toUpperCase()}</h3><small>Scritto/Grafico<br>${m[2]}/10/24</small></a>`,
            )
            .join("")}</div>`;
        body += todayExtra(d);
      }
    }
  $("header").innerHTML =
    custom ||
    `<div class="title">${parent ? `<a href="#${parent}" aria-label="Indietro">${icon("chevron-left")}</a>` : ""}${title}</div>` +
      (tabs.length
        ? `<div class="tabs">${tabs.map(([k, t]) => `<a class="${k === id ? "active" : ""}" href="#${page}/${k}">${t}</a>`).join("")}</div>`
        : "");
  $("main").innerHTML = body;
  $("nav").innerHTML = parent
    ? ""
    : nav
        .map(
          ([key, t, i]) =>
            `<a href="#${key}" class="${section === key ? "active" : ""}" ${section === key ? 'aria-current="page"' : ""}>${icon(i)}${t}</a>`,
        )
        .join("");
  $("nav").hidden = !!parent;
  capsule($("nav"), parent ? -1 : nav.findIndex(([key]) => key === section));
  $(".tabs .active")?.scrollIntoView({ inline: "center" });
  window.scrollTo(0, history.state?.scroll || 0);
  if ($(".carousel")) $(".carousel").scrollLeft = history.state?.rail || 0;
  moveStrip();
  enhancePage(page);
  transitionPage();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-day]");
  if (b) return navigate("#oggi/" + b.dataset.day, true);
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (a.matches('[aria-label="Indietro"]')) {
    if (history.state?.from) history.back();
    else navigate(a.hash, true);
    return;
  }
  navigate(a.hash, !!a.closest(".tabs"));
});
let touchStart;
document.addEventListener(
  "touchstart",
  (e) => {
    touchStart =
      e.touches.length === 1 &&
      !e.target.closest(".carousel,.tabs,.handle,input,select")
        ? e.touches[0]
        : null;
  },
  { passive: true },
);
document.addEventListener(
  "touchend",
  (e) => {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart.clientX;
    const dy = e.changedTouches[0].clientY - touchStart.clientY;
    const week = touchStart.target.closest(".days");
    touchStart = null;
    if (Math.abs(dx) < 55 || Math.abs(dx) < 2 * Math.abs(dy)) return;
    const dir = dx < 0 ? 1 : -1;
    const active = $(".days .active");
    if (active) {
      const target = Number(active.dataset.day) + dir * (week ? 7 : 1);
      if (target >= 1 && target <= 365) navigate("#oggi/" + target, true);
    } else {
      const tab = $(".tabs .active");
      const next =
        dir > 0 ? tab?.nextElementSibling : tab?.previousElementSibling;
      if (next) navigate(next.hash, true);
    }
  },
  { passive: true },
);
window.addEventListener("touchcancel", () => {
  touchStart = null;
});
events.forEach((e) => {
  if (causes.some((_, i) => demo.get(`cause${e[1]}-${i}`))) e[2] = true;
});
window.addEventListener("hashchange", render);
render();
