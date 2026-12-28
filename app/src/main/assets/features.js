const tiles = {
  grades: "Valutazioni",
  absence: "Assenze",
  shortcuts: "Collegamenti",
  due: "Compiti",
  averages: "Medie per materia",
  next: "Prossimi colloqui",
};
let layout = Object.keys(tiles);
try {
  const saved = JSON.parse(localStorage.getItem("cvp:layout"));
  if (
    Array.isArray(saved) &&
    saved.length === layout.length &&
    new Set(saved).size === layout.length &&
    saved.every((k) => layout.includes(k))
  )
    layout = saved;
} catch {}
function registry(grades, absence, shortcuts) {
  const remaining = Object.keys(tasks).filter((d) => !demo.get("task" + d));
  const appointments = meetings.flatMap(([subject, day, , hours], i) =>
    hours
      .filter((h, j) => demo.get(`slot${i}-${j}`))
      .map((h) => `<div class="booked-card"><small>Individuale</small><b>${subject}</b><p>${day} · ${h}</p></div>`),
  );
  if (demo.get("overall"))
    appointments.push("<p>Colloquio generale · 8 novembre · 15:00</p>");
  const content = {
    grades: gradePanels(grades),
    absence,
    shortcuts,
    due: `<a class="card" href="#compiti"><div class="between"><b>Compiti</b>${arrow}</div>${remaining.map((d) => `<p class="between"><span>${tasks[d][0]}</span><small>${d} ottobre</small></p>`).join("") || "<p>Tutti i compiti sono svolti</p>"}</a>`,
    averages: `<article class="card"><h3>Medie per materia</h3>${subjects.map((s, i) => `<a class="between subject-item" href="#materia/${i}">${s}<b>${avg(marks.filter((m) => m[0] === s))}</b></a>`).join("")}</article>`,
    next: `<a class="card" href="#colloqui/prenotati"><div class="between"><b>Prossimi colloqui prenotati</b>${arrow}</div>${appointments.join("") || '<p class="small">Nessun colloquio prenotato</p>'}</a>`,
  };
  return (
    layout
      .filter((k) => !demo.get("hide-" + k))
      .map((k) => `<section data-panel="${k}">${content[k]}</section>`)
      .join("") || "<p>Usa la matita per aggiungere una scheda.</p>"
  );
}
function configure() {
  return `<p class="small">Scegli le schede da mostrare e usa le frecce o trascina la maniglia per ordinarle.</p>${layout.map((k, i) => `<div data-tile="${k}" class="row sort"><button class="handle" aria-label="Trascina ${tiles[k]}">${icon("grip-vertical")}</button><label class="grow"><input type="checkbox" data-show="${k}" ${demo.get("hide-" + k) ? "" : "checked"}>${tiles[k]}</label><button aria-label="Sposta su ${tiles[k]}" data-move="-1" ${i === 0 ? "disabled" : ""}>${icon("chevron-up")}</button><button aria-label="Sposta giù ${tiles[k]}" data-move="1" ${i === layout.length - 1 ? "disabled" : ""}>${icon("chevron-down")}</button></div>`).join("")}${sizeOptions()}<button class="action outline" id="reset-layout">Ripristina ordine e schede</button>`;
}
function saveLayout() {
  try {
    localStorage.setItem("cvp:layout", JSON.stringify(layout));
  } catch {}
  const top = scrollY;
  render();
  window.scrollTo(0, top);
}
function moveTile(from, to) {
  if (from < 0 || to < 0 || to >= layout.length || from === to) return;
  layout.splice(to, 0, layout.splice(from, 1)[0]);
  saveLayout();
}
let dragging;
document.addEventListener("pointerdown", (e) => {
  const handle = e.target.closest(".handle");
  if (!handle) return;
  handle.setPointerCapture(e.pointerId);
  dragging = handle.closest("[data-tile]");
  dragging.classList.add("lift");
});
function finishDrag(e) {
  if (!dragging) return;
  const origin = dragging;
  dragging = null;
  origin.classList.remove("lift");
  const dest = document
    .elementFromPoint(e.clientX, e.clientY)
    ?.closest("[data-tile]");
  if (e.type === "pointerup" && dest)
    moveTile(
      layout.indexOf(origin.dataset.tile),
      layout.indexOf(dest.dataset.tile),
    );
}
document.addEventListener("pointerup", finishDrag);
document.addEventListener("pointercancel", finishDrag);
function taskList(id) {
  const days = Object.keys(tasks).filter(
    (d) => id === "0" || demo.get("task" + d) === (id === "done"),
  );
  return `<label class="between taskpick">Materia<select id="pick"><option value="">Tutte</option>${[...new Set(Object.values(tasks).map((t) => t[0]))].map((s) => `<option>${s}</option>`).join("")}</select></label>${days.map((d) => `<section data-subject="${tasks[d][0]}"><a class="between" href="#consegna/${d}"><h2>${d} ottobre</h2><small>Dettaglio ${icon("chevron-right")}</small></a>${homework(d)}</section>`).join("")}<p class="no-tasks" ${days.length ? "hidden" : ""}>Nessun compito da mostrare</p>`;
}
function filterSubjects() {
  const picker = $("#pick");
  if (!picker) return;
  let shown = 0;
  document.querySelectorAll("[data-subject]").forEach((s) => {
    s.hidden = !!picker.value && s.dataset.subject !== picker.value;
    if (!s.hidden) shown++;
  });
  $(".no-tasks").hidden = shown > 0;
}
function noteView(id) {
  return id === "disciplinari"
    ? '<div class="card">Nessuna nota disciplinare</div>'
    : `<details class="card lesson"><summary><small>30 ottobre 2024 · Matematica</small><h3>Materiale per la prossima lezione</h3></summary>Portare righello e carta millimetrata per rappresentare le frazioni sulla retta numerica.</details>`;
}
function searchBox(section) {
  return `<label class="finder">${icon("search")}<input type="search" autocapitalize="off" placeholder="Cerca in ${section}" aria-label="Cerca in ${section}"></label><p hidden id="no-results">Nessun risultato</p>`;
}
function filterList(input) {
  const normalize = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const q = normalize(input.value.trim());
  let count = 0;
  for (const el of document.querySelectorAll(
    "main > .row, main > article, main > details, main > .timeline > details, main > div.card",
  )) {
    el.hidden = !normalize(el.textContent).includes(q);
    if (!el.hidden) count++;
  }
  for (const h of document.querySelectorAll("h2.date")) {
    let next = h.nextElementSibling;
    h.hidden = true;
    while (next && !next.matches("h2.date")) {
      if (!next.hidden) h.hidden = false;
      next = next.nextElementSibling;
    }
  }
  $("#no-results").hidden = !!count || !q;
}
function todayExtra(day) {
  const todayLessons = lessons.filter((l) => l[0] === day);
  const schedule = calendarEvents.filter((e) => e[0] === day);
  return (
    (schedule.length
      ? `<h2>Agenda</h2>${schedule.map(([, kind, name, time]) => `<a class="card" href="#agenda/${kind}"><small>${kind}</small><h3>${name}</h3>${time}</a>`).join("")}`
      : "") +
    (todayLessons.length
      ? `<h2>Lezioni</h2><div class="timeline">${todayLessons.map(([, time, s, topic, detail]) => `<details class="card lesson"><summary><small>${time}</small><div class="between"><b>${s}</b>${icon("chevron-down")}</div>${topic}</summary><hr>${detail}</details>`).join("")}</div>`
      : "") +
    (day === 30
      ? `<h2>Note e annotazioni</h2>${card("note", "Materiale per la prossima lezione")}`
      : "")
  );
}
document.addEventListener("input", (e) => {
  if (e.target.matches(".finder input")) filterList(e.target);
});
document.addEventListener("change", (e) => {
  if (e.target.id === "pick") filterSubjects();
  if (e.target.dataset.show)
    demo.set("hide-" + e.target.dataset.show, !e.target.checked);
});
document.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  if (btn.id === "reset-layout") {
    demo.set("mini-mean", false);
    demo.set("mini-list", false);
    layout = Object.keys(tiles);
    layout.forEach((k) => demo.set("hide-" + k, false));
    saveLayout();
  }
  if (btn.dataset.move) {
    const index = layout.indexOf(btn.closest("[data-tile]").dataset.tile);
    moveTile(index, index + Number(btn.dataset.move));
  }
  if (btn.dataset.task) {
    const key = "task" + btn.dataset.task;
    demo.set(key, !demo.get(key));
    const picker = $("#pick")?.value;
    const query = $(".finder input")?.value;
    const top = scrollY;
    render();
    if (picker) {
      $("#pick").value = picker;
      filterSubjects();
    }
    if (query) {
      $(".finder input").value = query;
      filterList($(".finder input"));
    }
    window.scrollTo(0, top);
  }
});
