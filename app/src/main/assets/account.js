function demoAccess(id) {
  const next = (target, label) => action("accesso/" + target, label);
  const step = (title, desc, buttons) => box(title, `<p>${desc}</p>${buttons}`);
  const home = entry("accesso", "Torna alla scelta profilo", "users");
  const options = {
    0: () =>
      `<div class="demo-header"><b>CLASSEVIVA+</b><p>Accesso dimostrativo</p></div>${step("Scegli un profilo", "I due profili condividono i dati di Andrea Leone nella demo.", `<button class="action" data-role="student">Studente</button><button class="action outline" data-role="family">Famiglia</button>`)}${entry("accesso/guida", "Primo accesso", "user-round")}${entry("accesso/recupero", "Recupero accesso", "mail")}${entry("accesso/associa", "Associa e-mail", "mail-open")}`,
    guida: () =>
      step(
        "Primo accesso",
        "Nel percorso dimostrativo puoi provare la verifica di un contatto fittizio.",
        next("controllo", "Inizia"),
      ),
    controllo: () =>
      step(
        "Verifica del profilo",
        "Scegli quale canale simulare. Nessun messaggio sarà inviato.",
        next("email", "E-mail") + next("telefono", "Telefono"),
      ),
    email: () =>
      step(
        "Seleziona e-mail",
        "andrea@example.invalid",
        next("inviata", "Simula invio") +
          next("noemail", "Nessun indirizzo disponibile"),
      ),
    telefono: () =>
      step(
        "Seleziona telefono",
        "Numero di esempio · •••• 00",
        next("sms", "Simula SMS") +
          next("notelefono", "Nessun numero disponibile"),
      ),
    noemail: () =>
      step(
        "E-mail non associata",
        "Puoi simulare l’associazione di un indirizzo.",
        next("associa", "Associa e-mail"),
      ),
    notelefono: () =>
      step(
        "Telefono non associato",
        "Prova il percorso alternativo tramite e-mail.",
        next("email", "Usa e-mail"),
      ),
    associa: () =>
      step(
        "Associa e-mail",
        "Indirizzo dimostrativo · andrea@example.invalid",
        next("inviata", "Simula conferma"),
      ),
    inviata: () =>
      step(
        "E-mail di prova",
        "Questa anteprima rappresenta la conferma di un messaggio.",
        next("aggiorna", "Prosegui nella demo"),
      ),
    sms: () =>
      step(
        "SMS di prova",
        "La conferma del numero è simulata.",
        next("aggiorna", "Prosegui nella demo"),
      ),
    recupero: () =>
      step(
        "Recupero accesso",
        "Seleziona il percorso da esplorare.",
        next("controllo", "Verifica contatto") +
          next("web", "Recupero via web"),
      ),
    web: () =>
      step(
        "Recupero via web",
        "Anteprima offline della procedura di recupero.",
        next("email", "Scegli e-mail"),
      ),
    aggiorna: () =>
      step(
        "Aggiornamento password",
        "La demo non chiede né modifica password. Concludi la simulazione per scegliere il profilo.",
        next("0", "Fine"),
      ),
  };
  return (
    (Object.prototype.hasOwnProperty.call(options, id)
      ? options[id]()
      : options[0]()) +
    (id === "0" ? "" : home) +
    hint("Nessuna credenziale reale richiesta.")
  );
}
function profile() {
  return (
    `<div class="card center"><span class="initials">AL</span><h2>Andrea Leone</h2><p>3A · ${demo.get("family") ? "Famiglia" : "Studente"}</p><small>Anno scolastico 2024/25 · Demo</small></div>` +
    entry("badge", "Visualizza Badge", "id-card") +
    entry("scanner", "Scansiona QR Code", "scan-line") +
    entry("precedente", "Anno precedente web", "history") +
    entry("accesso", "Cambia profilo", "users") +
    entry("impostazioni", "Impostazioni", "settings") +
    entry("migrazione", "Studenti e Famiglie", "circle-alert")
  );
}
function badgeView(full) {
  return (
    `<article class="card center demo-pass"><small>FACSIMILE · NON VALIDO</small><h2>Andrea Leone</h2><p>Classe 3A · Studente</p><div class="stripes ${full ? "full" : ""}"><b>DEMO</b></div><small>Codice illustrativo non utilizzabile</small></article>` +
    (full
      ? ""
      : entry("codice", "Schermo intero", "maximize") +
        entry("scanner", "Lettore QR e codici a barre", "scan-line"))
  );
}
function notificationView() {
  const groups = [
    "Valutazioni",
    "Assenze",
    "Note e annotazioni",
    "Compiti",
    "Materiale didattico",
    "Bacheca",
    "Colloqui",
  ];
  return (
    hint("Preferenze dimostrative. La demo non riceve notifiche push.") +
    box("Notifiche", groups.map((s, i) => toggle("notify" + i, s)).join(""))
  );
}
function storageView() {
  const stats = [
    ["Compiti", Object.keys(tasks).filter((d) => demo.get("task" + d)).length],
    ["Circolari lette", notices.filter((n) => demo.get("read" + n[0])).length],
    ["Pasti prenotati", mealDays.filter((d) => demo.get("meal" + d)).length],
    ["Libri nel carrello", books.filter((_, i) => demo.get("book" + i)).length],
  ];
  const groups=new Map();
  let bytes = 0;
  try {
    for (const key of Object.keys(localStorage))
      if (key.startsWith("cvp:")){
        const size=new Blob([key,localStorage.getItem(key)]).size;
        const group=[[/^cvp:(meal|paid|slot|overall)/,"Servizi"],[/^cvp:(task|cause|read|join|reply)/,"Registro"],
          [/^cvp:(notify|layout|theme|size)/,"Preferenze"]].find(([re])=>re.test(key))?.[1]||"Altri dati demo";
        bytes+=size;
        groups.set(group,(groups.get(group)||0)+size);
      }
  } catch {}
  return (
    box(
      "Spazio utilizzato",
      `<strong class="amount">${bytes} B</strong>${hint("Dimensione delle chiavi e dei valori della demo in UTF-8. Esclude il pacchetto Android.")}`,
    ) +
    '<details class="card data-usage"><summary>Ripartizione dello spazio</summary>'+
      ([...groups].sort((a,b)=>b[1]-a[1]).map(([title,n])=>
        '<label>'+title+' · '+n+' B<progress max="'+bytes+'" value="'+n+'"></progress></label>').join("") ||
        hint("Nessuna preferenza salvata."))+'</details>'+
    box(
      "Dati locali",
      stats
        .map(
          ([s, n]) => `<div class="subject-item between">${s}<b>${n}</b></div>`,
        )
        .join(""),
    )
  );
}
function preferencesLinks() {
  return (
    entry("notifiche", "Notifiche", "bell") +
    entry("spazio", "Dati e spazio", "database") +
    entry("privacy", "Privacy", "shield") +
    entry("termini", "Termini e informative", "file-text") +
    entry("versione", "Versione applicazione", "info")
  );
}
const reading = [
  [
    "Come si calcola una media?",
    "Somma i voti e dividi per il loro numero. Con 6, 7 e 8 ottieni 21 diviso 3, cioè 7.",
    "Quanto vale la media di 6 e 9?",
    "7,5",
  ],
  [
    "Frazioni equivalenti",
    "Per trovare una frazione equivalente moltiplica numeratore e denominatore per lo stesso numero diverso da zero.",
    "Quale frazione ottieni raddoppiando entrambi i termini di 3/5?",
    "6/10",
  ],
];
function extraView(id) {
  if (id === "salvati" || id === "0")
    return (
      reading
        .map(([title], i) =>
          id === "0" || demo.get("fav" + i)
            ? entry("lettura/" + i, title, "book-open", "1 minuto")
            : "",
        )
        .join("") || box("Salvati", "Non hai ancora salvato una lettura.")
    );
  return "";
}
function tip(id) {
  const [title, desc, question, answer] = reading[+id] || reading[0];
  return box(
    title,
    `<p>${desc}</p><hr>${question}<details><summary class="category">Mostra soluzione</summary>${answer}</details>${localButton("fav" + (+id || 0), "Salva", "Rimuovi dai salvati")}`,
  );
}
function migration(id) {
  return id === "faq"
    ? box(
        "Domande frequenti",
        `<details><summary>Quale profilo devo scegliere?</summary><p>Nella demo puoi provare Studente e Famiglia dalla pagina Profilo.</p></details><hr><details><summary>I dati sono condivisi?</summary><p>Le due viste locali condividono le informazioni dello stesso studente fittizio.</p></details>`,
      )
    : box(
        "Studenti e Famiglie",
        `<p>I due profili sono disponibili in una sola app. Qui puoi provarli usando i dati di esempio.</p>${action("accesso", "Scegli profilo")}`,
      ) + entry("migrazione/faq", "Domande frequenti", "info");
}
document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-role]");
  if (!button) return;
  demo.set("family", button.dataset.role === "family");
  navigate("#profilo", true);
});
