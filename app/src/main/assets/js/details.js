function monthPicker(id) {
  const november = id === "11";
  const days = november ? 30 : 31;
  const lead = november ? 4 : 1;
  const available = mealDays.filter((d) => d > 31 === november);
  const booked = available.filter((d) => demo.get("meal" + d));
  return (
    `<section class="card"><div class="between"><a aria-label="Ottobre" href="#calendario/10">${icon("chevron-left")}</a><b>${november ? "Novembre" : "Ottobre"} 2024</b><a aria-label="Novembre" href="#calendario/11">${icon("chevron-right")}</a></div>
 <div class="month-grid">${"LMMGVSD"
   .split("")
   .map((l) => `<b>${l}</b>`)
   .join("")}${"<span></span>".repeat(lead)}${Array.from(
   { length: days },
   (_, n) => {
     const d = n + 1 + (november ? 31 : 0);
     return available.includes(d)
       ? `<a class="available ${booked.includes(d) ? "taken" : ""}" href="#mensa/${d}">${n + 1}</a>`
       : `<span>${n + 1}</span>`;
   },
 ).join(
   "",
 )}</div><hr>${hint("Rosso · Giorno di servizio<br>Verde · Pasto prenotato")}</section>` +
    box(
      "Riepilogo mensile",
      `<div class="between">Pasti prenotati<b>${booked.length}</b></div><p class="between">Totale<b>${euro(booked.length * 4)}</b></p>`,
    )
  );
}
function attachment(id) {
  if (id === "42")
    return (
      box(
        "Programma della visita",
        "<small>Allegato alla circolare 42</small><p>08:15 · Ritrovo nel cortile</p><p>09:30 · Visita guidata</p><p>11:00 · Laboratorio di mineralogia</p><p>13:00 · Rientro a scuola</p>",
      ) + entry("pagamento/0", "Quota di partecipazione", "wallet")
    );
  const resource = materials[+id];
  if (!resource) return hint("Allegato non disponibile");
  const [subject, title, date, text, example, exercise] = resource;
  return box(
    title,
    `<small>${subject} · ${date}</small><p>${text}</p><p class="example">${example}</p><hr><b>Esercizio</b><p>${exercise}</p>`,
  );
}
function folderView() {
  return materials
    .map(
      ([subject, title, date], i) =>
        `<details class="card"><summary class="between"><b>${icon("folder")} ${subject}</b>${icon("chevron-down")}</summary><hr>${hint(teachers[subject])}${entry("allegato/" + i, title, "file-text", date)}</details>`,
    )
    .join("");
}
function previewReply() {
  return box(
    "Risposta alla comunicazione",
    `<form id="answer"><label>Risposta di prova<select name="reply"><option value="yes">Partecipo al laboratorio</option><option value="no">Non partecipo</option></select></label><p class="small">Questa risposta resta sul dispositivo.</p><button class="action">Salva risposta</button></form>`,
  );
}
document.addEventListener("submit", (e) => {
  if (e.target.id !== "answer") return;
  e.preventDefault();
  demo.set("reply", e.target.elements.reply.value === "yes");
  demo.set("declined", e.target.elements.reply.value === "no");
  history.back();
});
