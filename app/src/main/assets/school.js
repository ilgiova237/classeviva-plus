const demo = {
  get(key) {
    try {
      return localStorage.getItem("cvp:" + key) === "1";
    } catch {
      return this[key] === true;
    }
  },
  set(key, value) {
    this[key] = value;
    try {
      localStorage.setItem("cvp:" + key, value ? "1" : "0");
    } catch {}
  },
};
const notices = [
  [
    "42",
    "Uscita al museo di scienze",
    "Circolare",
    "30 ottobre",
    "5 novembre",
    "La classe 3A visiterà il museo venerdì 8 novembre. Ritrovo alle 8:15 nel cortile della scuola e rientro alle 13:00.",
    true,
  ],
  [
    "41",
    "Assemblea di istituto",
    "Comunicazione",
    "29 ottobre",
    "31 ottobre",
    "Giovedì 31 ottobre dalle 10 alle 12 si terrà l’assemblea di istituto in aula magna. Gli studenti raggiungeranno l’aula con il docente della terza ora.",
  ],
  [
    "38",
    "Biblioteca scolastica",
    "Avviso",
    "22 ottobre",
    "20 dicembre",
    "La biblioteca apre il martedì e il giovedì dalle 14:00 alle 16:00. Per il prestito porta la tessera scolastica.",
  ],
  [
    "32",
    "Elezioni dei rappresentanti",
    "Circolare",
    "14 ottobre",
    "18 ottobre",
    "Le votazioni si tengono il 18 ottobre durante le ultime due ore di lezione.",
    false,
    true,
  ],
];
const materials = [
  [
    "Matematica",
    "Frazioni equivalenti",
    "30 ottobre",
    "Moltiplicando numeratore e denominatore per lo stesso numero diverso da zero, il valore della frazione non cambia.",
    "2/3 = 4/6 = 6/9",
    "Scrivi due frazioni equivalenti a 5/8.",
  ],
  [
    "Inglese",
    "Present perfect",
    "30 ottobre",
    "Usa have o has con il participio passato. Just si colloca tra l’ausiliare e il participio.",
    "I have just finished my homework.",
    "Scrivi una frase con already e una con yet.",
  ],
  [
    "Italiano",
    "Inferno, canto III",
    "28 ottobre",
    "Dante e Virgilio attraversano la porta dell’Inferno e incontrano gli ignavi. Il viaggio prosegue fino al fiume Acheronte.",
    "Parole chiave · soglia, scelta, responsabilità",
    "Spiega perché gli ignavi inseguono un’insegna.",
  ],
];
const meetings = [
  ["Matematica", "4 novembre", "Aula 12", ["09:00", "09:15", "09:30"]],
  ["Italiano", "5 novembre", "Aula 8", ["10:15", "10:30"]],
  ["Inglese", "6 novembre", "Aula 4", []],
];
const calendarEvents = [
  [30, "Verifica", "Matematica", "Numeri razionali · 07:30 – 08:30"],
  [31, "Evento", "Assemblea di istituto", "Aula magna · 10:00 – 12:00"],
  [
    39,
    "Evento",
    "Uscita al museo di scienze",
    "Cortile della scuola · 08:15 – 13:00",
  ],
];
function agendaView(filter) {
  const entries = calendarEvents.map(([day, type, title, info]) => [
    day,
    type,
    `<div class="card"><small class="category">${type}</small><h3>${title}</h3>${info}</div>`,
  ]);
  for (const d of Object.keys(tasks))
    entries.push([+d, "Compiti", homework(d)]);
  let last = 0;
  return (
    entries
      .sort((a, b) => a[0] - b[0])
      .filter(([, type]) => filter === "0" || type === filter)
      .map(([d, , html]) => {
        const date = new Date(2024, 9, d).toLocaleDateString("it-IT", {
          weekday: "long",
          day: "numeric",
          month: "long",
        });
        const heading = d === last ? "" : `<h2 class="date">${date}</h2>`;
        last = d;
        return heading + html;
      })
      .join("") || "<p>Nessun appuntamento</p>"
  );
}
function board() {
  const hidden = demo.get("hideExpired");
  return (
    `<label class="between card filter">Nascondi comunicazioni non attive<input type="checkbox" id="hide" ${hidden ? "checked" : ""}></label>` +
    notices
      .map(([n, title, type, date, , , , expired]) => {
        if (hidden && expired) return "";
        const read = demo.get("read" + n);
        return `<a href="#avviso/${n}" class="row"><span class="mail ${read ? "read" : ""}" aria-label="${read ? "Letta" : "Da leggere"}">${icon(read ? "mail-open" : "mail")}</span><div><small>${type} n. ${n} · ${date}</small><h3>${title}</h3><small>${expired ? "Scaduta" : demo.get("join" + n) ? "Adesione confermata" : read ? "Letta" : "Da leggere"}</small></div>${icon("chevron-right")}</a>`;
      })
      .join("")
  );
}
function notice(id) {
  const item = notices.find(([n]) => n === id);
  if (!item) return "<p>Comunicazione non disponibile</p>";
  const [n, title, type, date, until, body, join] = item;
  demo.set("read" + n, true);
  return `<article class="card"><small>${type} n. ${n} · ${date}</small><h2>${title}</h2><p>${body}</p><hr><small>Scadenza · ${until}</small>${join ? `<button class="action" data-join="${n}">${demo.get("join" + n) ? "Rimuovi adesione" : "Aderisci"}</button><small>Simulazione locale. Nessuna risposta viene inviata alla scuola.</small>` : ""}</article>`;
}
function materialView() {
  return materials
    .map(
      ([subject, title, date, content, example, task]) =>
        `<details class="card lesson"><summary><small>${subject} · ${date}</small><div class="between"><b>${title}</b>${icon("chevron-down")}</div></summary><hr><small>${teachers[subject]}</small><p>${content}</p><p class="example">${example}</p><b>Esercizio</b><p>${task}</p></details>`,
    )
    .join("");
}
function appointments(booked) {
  const cards = meetings
    .map(([subject, day, room, hours], i) => {
      const slot = hours.findIndex((_, j) => demo.get(`slot${i}-${j}`));
      if (booked && slot === -1) return "";
      const heading = `<small>${subject}</small><h3>${teachers[subject]}</h3><p>${day} · ${room}</p>`;
      if (slot !== -1)
        return `<article class="card">${heading}<b class="ok">Prenotato alle ${hours[slot]}</b><button class="action outline" data-talk-info="${i}">Dettagli prenotazione</button><button class="action outline" data-cancel="${i}-${slot}">Annulla prenotazione</button></article>`;
      if (!hours.length)
        return `<article class="card">${heading}<b class="status">Posti esauriti</b></article>`;
      return `<details class="card lesson"><summary>${heading}<div class="between"><b class="category">${hours.length} posti disponibili</b>${icon("chevron-down")}</div></summary><hr><form data-book="${i}"><label>Orario<select name="time">${hours.map((h, j) => `<option value="${j}">${h}</option>`).join("")}</select></label><button class="action">Prenota</button></form></details>`;
    })
    .join("");
  return (
    `<p class="small">Demo del profilo famiglia · Le prenotazioni restano sul dispositivo.</p>` +
    (cards || '<div class="card">Nessun colloquio prenotato</div>')
  );
}
document.addEventListener("change", (e) => {
  if (e.target.id === "hide") {
    demo.set("hideExpired", e.target.checked);
    render();
  }
});
document.addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  const { join, cancel } = button.dataset;
  if (join) {
    demo.set("join" + join, !demo.get("join" + join));
    render();
  }
  if (cancel) {
    demo.set("slot" + cancel, false);
    render();
  }
});
document.addEventListener("submit", (e) => {
  const i = e.target.dataset.book;
  if (i === undefined) return;
  e.preventDefault();
  demo.set(`slot${i}-${e.target.elements.time.value}`, true);
  navigate("#colloqui/prenotati", true);
  showDemoInfo("Prenotazione confermata",[meetings[i][0],meetings[i][1]+" · "+meetings[i][3][e.target.elements.time.value],"Nessun dato inviato alla scuola."]);
});
const books = [
  ["Italiano", "Percorsi di letteratura", 2490, "#006e7e"],
  ["Matematica", "Algebra e geometria 3", 2910, "#24478e"],
  ["Inglese", "English in context", 2150, "#b65523", true],
  ["Storia", "Il mondo medievale", 1980, "#723958", true],
];
function shop(tab) {
  let sum = 0;
  const price = (n) =>
    (n / 100).toLocaleString("it-IT", { style: "currency", currency: "EUR" });
  const items = books
    .map(([subject, title, cents, color, owned], i) => {
      const inCart = demo.get("book" + i);
      if (tab === "carrello" ? !inCart : !!owned !== (tab === "uso")) return "";
      sum += cents;
      return `<article class="card flex"><span class="cover" style="background:${color}">${subject.slice(0, 3).toUpperCase()}<br>3</span><div class="grow"><small>${subject}</small><h3>${title}</h3><div class="between"><b>${price(cents)}</b><button class="cart" data-book-id="${i}" aria-label="${inCart ? "Rimuovi" : "Aggiungi"} ${title}">${icon(inCart ? "check" : "shopping-bag")} ${inCart ? "Rimuovi" : "Aggiungi"}</button></div></div></article>`;
    })
    .join("");
  return (
    '<p class="small">Classe 3A · Catalogo dimostrativo senza acquisti</p>' +
    (items || '<div class="card">Il carrello è vuoto</div>') +
    (tab === "carrello" && sum
      ? `<div class="card between"><b>Totale</b><b>${price(sum)}</b></div>`
      : "")
  );
}
const causes = ["Motivi di salute", "Motivi familiari", "Trasporto"];
function booklet() {
  return (
    '<p class="small">Simulazione famiglia · Nessuna giustificazione viene trasmessa alla scuola.</p>' +
    events
      .map(([t, d, done]) => {
        const cause = causes.find((_, i) => demo.get(`cause${d}-${i}`));
        const label = { A: "Assenza", U: "Uscita", R: "Ritardo" }[t];
        return `<article class="card"><h3>${label} · ${d} ottobre</h3>${done ? `<b class="ok">Giustificato</b>${cause ? `<p>${cause}</p><button class="action outline" data-reset="${d}">Annulla simulazione</button>` : ""}` : `<form data-excuse="${d}" class="lesson"><label>Motivo<select name="cause">${causes.map((c, i) => `<option value="${i}">${c}</option>`).join("")}</select></label><button class="action">Simula giustificazione</button></form>`}</article>`;
      })
      .join("")
  );
}
function updateExcuse(day, index) {
  const record = events.find((e) => e[1] === day);
  if (!record || day === 30) return;
  causes.forEach((_, i) => demo.set(`cause${day}-${i}`, i === index));
  record[2] = index >= 0;
  render();
}
document.addEventListener("submit", (e) => {
  if (!e.target.matches("[data-excuse]")) return;
  e.preventDefault();
  updateExcuse(+e.target.dataset.excuse, +e.target.elements.cause.value);
});
document.addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  const { bookId, reset } = button.dataset;
  if (reset) updateExcuse(+reset, -1);
  if (bookId !== undefined) {
    const key = "book" + bookId;
    demo.set(key, !demo.get(key));
    render();
  }
});
