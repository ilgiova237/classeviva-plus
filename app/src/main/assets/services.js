const box = (title, body) =>
  `<article class="card"><h3>${title}</h3>${body}</article>`;
const hint = (text) => `<p class="small">${text}</p>`;
const action = (route, label) =>
  `<a class="action launch" href="#${route}">${label}</a>`;
const entry = (url, label, symbol = "file-text", sub = "") =>
  `<a class="row service" href="#${url}"><span class="glyph">${icon(symbol)}</span><div><b>${label}</b>${sub ? `<br><small>${sub}</small>` : ""}</div>${icon("chevron-right")}</a>`;
const localButton = (key, off, on) =>
  `<button class="action ${demo.get(key) ? "outline" : ""}" data-local="${key}">${demo.get(key) ? on : off}</button>`;
const toggle = (key, label) =>
  `<label class="between filter pref">${label}<input type="checkbox" data-pref="${key}" ${demo.get(key) ? "checked" : ""}></label>`;
const euro = (n) =>
  n.toLocaleString("it-IT", { style: "currency", currency: "EUR" });
const menuGroups = [
  [
    "Registro",
    [
      ["voti", "Valutazioni", "notebook-tabs"],
      ["assenze", "Assenze & Libretto Web", "calendar"],
      ["agenda", "Agenda", "calendar-days"],
      ["lezioni", "Lezioni", "book-open"],
      ["compiti", "Compiti", "list-checks"],
      ["materiali", "Materiale didattico", "folder"],
      ["note", "Note e annotazioni", "pen-line"],
      ["scrutini", "Scrutini", "graduation-cap"],
    ],
  ],
  [
    "Comunicazioni",
    [
      ["bacheca", "Bacheca", "mail"],
      ["colloqui", "Colloqui", "users"],
      ["documenti", "Documenti", "files"],
    ],
  ],
  [
    "Servizi",
    [
      ["mensa", "Mensa", "utensils"],
      ["pagamenti", "Pagamenti", "wallet"],
      ["pls", "Progettazione didattica", "file-text"],
      ["extra", "ClasseViva Extra", "star"],
      ["shop", "Shop", "shopping-bag"],
      ["servizi", "Altre funzionalità", "layout-grid"],
    ],
  ],
  [
    "Account",
    [
      ["badge", "Badge", "id-card"],
      ["impostazioni", "Impostazioni", "settings"],
      ["accesso", "Cambia profilo", "users"],
    ],
  ],
];
function menuPage() {
  return (extraCover(false) +
    `<a class="identity card" href="#profilo"><span class="initials">AL</span><div class="grow"><b>Andrea Leone</b><br><small>3A · ${demo.get("family") ? "Famiglia" : "Studente"} · Demo</small></div>${icon("chevron-right")}</a><div class="quick">${[
      ["mensa", "Mensa", "utensils"],
      ["pagamenti", "Pagamenti", "wallet"],
      ["badge", "Badge", "id-card"],
      ["impostazioni", "Impostazioni", "settings"],
    ]
      .map(([url, t, i]) => `<a href="#${url}">${icon(i)}${t}</a>`)
      .join("")}</div>` +
    '<a class="action launch" href="cvplus://registro">Il mio registro · Dati reali</a>' +
    '<a class="action outline" href="cvplus://digital">SPID o CIE · Accesso ufficiale</a>' +
    menuGroups
      .map(
        ([title, items]) =>
          `<h2>${title}</h2><section class="list">${items.map((args) => entry(...args)).join("")}</section>`,
      )
      .join("")
  );
}
const mealNames = [
  "Pasta al pomodoro",
  "Risotto alla zucca",
  "Gnocchi al pesto",
  "Minestra di verdure",
  "Pasta al forno",
];
const mealDays = [28, 29, 30, 31, 35, 36, 37, 38, 39];
function canteen(id) {
  const selected = mealDays.includes(+id) ? +id : 30;
  const dayName = (d) =>
    new Date(2024, 9, d).toLocaleDateString("it-IT", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  const reserved = mealDays.filter((d) => d >= 30 && demo.get("meal" + d));
  const d = new Date(2024, 9, selected);
  const i = (d.getDay() + 6) % 7;
  const next = selected > 31;
  const balance = euro(32 - reserved.length * 4);
  const dates = next ? mealDays.slice(4) : mealDays.slice(0, 4);
  return `<article class="card"><div class="between"><b>Saldo disponibile</b><strong class="ok">${balance}</strong></div><small>${reserved.length} pasti prenotati · ${euro(4)} a pasto</small></article>
<section class="card"><div class="between"><a aria-label="Ottobre" href="#mensa/30">${icon("chevron-left")}</a><b>${next ? "Novembre" : "Ottobre"} 2024</b><a aria-label="Novembre" href="#mensa/35">${icon("chevron-right")}</a></div>
<div class="meal-week">${dates.map((n) => `<a href="#mensa/${n}" class="${selected === n ? "chosen" : ""}"><small>${dayName(n).slice(0, 3)}</small><b>${new Date(2024, 9, n).getDate()}</b><i class="${demo.get("meal" + n) ? "booked" : ""}"></i></a>`).join("")}</div><small>Giorni di servizio · Demo</small>${mealCalendar(next, selected)}</section>
<article class="card"><div class="between"><b class="date">${dayName(selected)}</b>${icon("utensils")}</div><hr>
<small>Primo</small><h3>${mealNames[i]}</h3><small>Secondo e contorno</small><h3>${["Frittata e patate", "Pollo e carote", "Merluzzo e spinaci", "Ceci e insalata", "Mozzarella e pomodori"][i]}</h3><small>Frutta</small><h3>Frutta di stagione</h3>
<button class="action outline" data-meal-info="${selected}">Menù e note del giorno</button>
<aside class="booking-window ${selected<30?"closed":""}" role="status">${selected<30?"Prenotazioni chiuse":reserved.includes(selected)?"Prenotazione confermata nella demo":"Prenotazioni aperte nella demo"}</aside>
${selected < 30 ? "" : localButton("meal" + selected, "Prenota pasto · 4,00 €", "Annulla prenotazione")}</article>
${mealReport(selected,dates,reserved,dayName)}
${box("Riepilogo", reserved.map((n) => `<a class="between subject-item" href="#mensa/${n}">${dayName(n)} ${icon("check")}</a>`).join("") || hint("Nessun pasto prenotato"))}
<details class="card"><summary>Legenda e informazioni</summary><p>Il punto verde indica un pasto prenotato. Le prenotazioni modificano solo il saldo dimostrativo.</p></details>`;
}
const bills = [
  ["Visita al museo", "5 novembre 2024", 12, "Spese di ingresso e trasporto"],
  ["Assicurazione scolastica", "12 novembre 2024", 8.5, "Copertura annuale"],
  ["Laboratorio di scienze", "10 ottobre 2024", 15, "Materiali di laboratorio"],
];
const paid = (i) => i === 2 || demo.get("paid" + i);
function payments(history) {
  const rows = bills
    .map(([label, date, cost], i) =>
      paid(i) === history
        ? entry(
            "pagamento/" + i,
            label,
            history ? "receipt" : "wallet",
            `${euro(cost)} · ${history ? "Pagato" : "Entro il " + date}`,
          )
        : "",
    )
    .join("");
  return (
    hint("Operazioni di esempio · Nessun addebito") +
    box(
      history ? "Totale pagato" : "Da pagare",
      `<strong class="amount">${euro(bills.reduce((sum, b, i) => (paid(i) === history ? sum + b[2] : sum), 0))}</strong>`,
    ) +
    (rows || box("Nessun avviso", "Non ci sono pagamenti in sospeso."))
  );
}
function bill(id, confirm) {
  const i = +id;
  if (!bills[i]) return hint("Avviso non disponibile");
  const [name, date, cost, description] = bills[i];
  return (
    box(
      name,
      `<p>${description}</p><small>Andrea Leone · Classe 3A</small><hr><div class="between">Importo<b>${euro(cost)}</b></div><p>Scadenza · ${date}</p>${paid(i) ? '<b class="ok">Pagato · Ricevuta dimostrativa</b>' + hint("Nessun valore fiscale.") : confirm ? hint("Simulazione offline. Non inserire dati di pagamento.") + localButton("paid" + i, "Simula pagamento", "Pagato") : action("pagonline/" + i, "Vai a PagOnline")}`,
    ) +
    (paid(i) ? entry("pagamenti/storico", "Storico pagamenti", "receipt") : "")
  );
}
const docs = [
  [
    "Patto educativo",
    "Piano di collaborazione tra scuola e famiglia",
    "La classe partecipa alle attività di gruppo e usa i materiali condivisi nel rispetto dei compagni.",
  ],
  [
    "Progetto di lettura",
    "Progettazione didattica · 3A",
    "Ogni studente sceglie un libro e prepara una breve presentazione per la classe.",
  ],
  [
    "Scheda di valutazione",
    "Scrutinio precedente · 2A",
    "Esito finale del percorso dimostrativo.",
  ],
];
function schoolDocs(tab) {
  const signed = demo.get("signed");
  if (tab === "firme")
    return signed
      ? box("Firme", "Nessun documento in attesa.")
      : entry(
          "documento/1",
          "Progetto di lettura",
          "pen-line",
          "In attesa di firma",
        );
  return (
    entry("documento/0", docs[0][0], "file-text", docs[0][1]) +
    (signed
      ? entry("documento/1", docs[1][0], "file-text", "Firmato nella demo")
      : "") +
    entry("documento/2", docs[2][0], "graduation-cap", docs[2][1])
  );
}
function reportCard() {
  return box(
    "Scrutinio finale",
    `<small>Anno 2023/24 · Classe 2A</small><p class="ok">Ammesso alla classe successiva</p>${subjects.map((s, i) => `<div class="between subject-item">${s}<b>${[8, 7, 7, 8, 7, 6][i]}</b></div>`).join("")}${hint("Esempio senza valore ufficiale.")}`,
  );
}
function documentPage(id) {
  if (id === "2") return reportCard();
  const d = docs[+id];
  if (!d) return hint("Documento non disponibile");
  return (
    box(
      d[0],
      `<small>${d[1]}</small><p>${d[2]}</p>${id === "1" ? hint("La simulazione sposta il documento tra Firme e Documenti. Non viene raccolta una firma.") + localButton("signed", "Simula firma", "Annulla simulazione") : ""}`,
    ) + entry("documenti", "Lista documenti", "files")
  );
}
function schoolWide() {
  return (
    box(
      "Ricevimento generale",
      `<small>Venerdì 8 novembre · 15:00 – 17:00</small><p>Aula magna · Classe 3A</p><p>Incontro con il consiglio di classe.</p>${demo.get("overall")?'<button class="action outline" data-talk-info="general">Dettagli prenotazione</button>':""}${localButton("overall", "Prenota colloquio generale", "Annulla prenotazione")}`,
    ) + hint("Prenotazione dimostrativa sul dispositivo.")
  );
}
const bulletins = [
  [
    "Ministeriale",
    "Orientamento scolastico",
    "24 ottobre",
    "La classe può consultare i percorsi formativi durante le giornate di orientamento.",
  ],
  [
    "Evoluta",
    "Laboratorio di fotografia",
    "30 ottobre",
    "Il laboratorio si terrà martedì 12 novembre dalle 14 alle 16. Conferma la partecipazione entro venerdì.",
  ],
];
function newsDetail(i) {
  const [type, title, date, body] = bulletins[i];
  demo.set("news" + i, true);
  return box(
    title,
    `<small>${type} · ${date}</small><p>${body}</p>${i === 1 ? localButton("reply", "Conferma partecipazione", "Revoca partecipazione") + hint("Risposta salvata solo nella demo.") : ""}`,
  );
}
function schoolBoard(i) {
  return entry(
    "circolare/" + i,
    bulletins[i][1],
    demo.get("news" + i) ? "mail-open" : "mail",
    bulletins[i][2] + " · " + (demo.get("news" + i) ? "Letta" : "Da leggere"),
  );
}
function absenceStats() {
  const records = events.map(([type,day])=>["2024-10-"+String(day).padStart(2,"0"),
    ({A:"absent",R:"late",U:"out"})[type] || "multiple"]);
  return (
    schoolMonths(records,new Date(2024,9,1)) +
    box(
      "Ottobre 2024",
      `<div class="month-grid">${"LMMGVSD"
        .split("")
        .map((l) => `<b>${l}</b>`)
        .join("")}<span></span>${Array.from({ length: 31 }, (_, i) => {
        const e = events.find((v) => v[1] === i + 1);
        return e
          ? `<a href="#evento/${i + 1}" class="event ${e[0]}">${i + 1}</a>`
          : `<span>${i + 1}</span>`;
      }).join("")}</div>${hint("Tocca un giorno colorato per il dettaglio.")}`,
    ) +
    Object.entries(types)
      .map(
        ([k, t]) =>
          `<div class="card between"><span class="badge mini event ${k}">${k}</span><b class="grow">${t}</b>${events.filter((e) => e[0] === k).length}</div>`,
      )
      .join("")
  );
}
function summaryGrades() {
  return (
    box(
      "Media voti generale",
      `<div class="between">${ring(marks)}<div><b>Primo periodo</b><p>${count(marks)}</p></div></div><hr>${subjects
        .map((s, i) => {
          const ms = marks.filter((m) => m[0] === s);
          return `<a class="score" href="#materia/${i}"><span>${s}</span><span class="track ${ms.reduce((a, m) => a + m[1], 0) < 6 * ms.length ? "low-score" : ""}"><i style="width:${(ms.reduce((a, m) => a + m[1], 0) * 10) / ms.length}%"></i></span><b>${avg(ms)}</b></a>`;
        })
        .join("")}`,
    ) + entry("voti/2", "Secondo periodo", "calendar", "Nessuna valutazione")
  );
}
document.addEventListener("change", (e) => {
  if (e.target.dataset.pref) demo.set(e.target.dataset.pref, e.target.checked);
});
document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-local]");
  if (!button) return;
  const k = button.dataset.local;
  if (k === "reply") demo.set("declined", false);
  demo.set(k, !demo.get(k));
  const top = scrollY;
  render();
  window.scrollTo(0, top);
});
