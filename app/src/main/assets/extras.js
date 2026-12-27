function sizeOptions() {
  return (
    '<details class="card"><summary>Guida al Registro</summary><p>Trascina la maniglia per cambiare ordine. Disattiva una scheda per nasconderla. Due schede Mini affiancate occupano una riga.</p></details><section class="card"><h3>Dimensioni delle schede</h3>' +
    [
      ["mean", "Media"],
      ["list", "Ultimi voti"],
    ]
      .map(
        ([key, title]) =>
          '<label class="between size-row">' +
          title +
          '<select data-size="' +
          key +
          '"><option value="wide">Larga</option><option value="mini" ' +
          (demo.get("mini-" + key) ? "selected" : "") +
          ">Mini</option></select></label>",
      )
      .join("") +
    "</section>"
  );
}
document.addEventListener("change", (e) => {
  if (e.target.matches("[data-size]"))
    demo.set("mini-" + e.target.dataset.size, e.target.value === "mini");
});
function gradePanels(original) {
  const mean = demo.get("mini-mean"),
    list = demo.get("mini-list");
  if (!mean && !list) return original;
  const card = document.createElement("article");
  card.innerHTML = original;
  const full = card.firstElementChild;
  const meanBody = mean
    ? '<a class="center" href="#voti/materie">' +
      ring(marks, "<small>Media</small>") +
      "</a>"
    : full.firstElementChild.outerHTML;
  const last = list
    ? '<a href="#voti"><h3>Valutazioni ' +
      arrow +
      "</h3></a>" +
      marks
        .slice(0, 2)
        .map(
          (m, i) =>
            '<a class="flex mini-row" href="#voto/' +
            i +
            '">' +
            badge(m, true) +
            "<b>" +
            m[0] +
            "</b></a>",
        )
        .join("")
    : full.children[2].outerHTML + full.children[3].outerHTML;
  return (
    '<div class="grid sized"><article class="card ' +
    (mean ? "compact" : "wide") +
    '">' +
    meanBody +
    '</article><article class="card ' +
    (list ? "compact" : "wide") +
    '">' +
    last +
    "</article></div>"
  );
}
function mealCalendar(next, selected) {
  const month = next ? 10 : 9,
    offset = next ? 31 : 0;
  const start = (new Date(2024, month, 1).getDay() + 6) % 7;
  let cells =
    Array.from("LMMGVSD", (x) => "<b>" + x + "</b>").join("") +
    "<span></span>".repeat(start);
  for (let i = 1; i <= (next ? 30 : 31); i++) {
    const n = offset + i;
    cells += mealDays.includes(n)
      ? '<a href="#mensa/' +
        n +
        '" class="' +
        (n === selected ? "selected " : "") +
        (demo.get("meal" + n) ? "taken" : "available") +
        '">' +
        i +
        "</a>"
      : "<small>" + i + "</small>";
  }
  return (
    '<details class="meal-month"><summary>Calendario mensile</summary><div class="month-grid">' +
    cells +
    "</div><small>Rosso · servizio disponibile<br>Verde · pasto prenotato</small></details>"
  );
}
function enhancePage(page) {
  refineDemo(page);
  if ((!page || page === "oggi") && !demo.get("guided040"))
    document.querySelector("main").prepend(tour());
  if (page === "menu") {
    const replay = document.createElement("button");
    replay.className = "action outline";
    replay.textContent = "Rivedi la guida";
    replay.onclick = () => {
      const guide = tour();
      replay.replaceWith(guide);
      guide.scrollIntoView();
    };
    document.querySelector("main").append(replay);
  }
  const rail = document.querySelector(".carousel");
  if (rail && rail.children.length > 1) {
    const count = rail.children.length;
    const heading = rail.previousElementSibling.querySelector("h2");
    for (const [direction, label, iconName] of [
      [-1, "Voto precedente", "chevron-left"],
      [1, "Voto successivo", "chevron-right"],
    ]) {
      const btn = document.createElement("button");
      btn.className = "rail-button";
      btn.setAttribute("aria-label", label);
      btn.innerHTML = icon(iconName);
      btn.onclick = () => {
        const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
        const max = rail.scrollWidth - rail.clientWidth;
        const dest =
          direction > 0 && rail.scrollLeft >= max - 2
            ? 0
            : direction < 0 && rail.scrollLeft <= 1
              ? max
              : Math.round(rail.scrollLeft / step + direction) * step;
        rail.scrollTo({
          left: dest,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
      };
      heading.append(btn);
    }
  }
  if (page === "notifiche") {
    document
      .querySelector("main")
      .insertAdjacentHTML(
        "afterbegin",
        '<aside class="card flex">' +
          icon("bell") +
          '<small>Le preferenze restano sul telefono. La prova genera una sola notifica locale.</small></aside><a class="action launch" href="cvplus://notify">Prova notifica locale</a>',
      );
  }
  if (page === "agenda") {
    const tabs = [...document.querySelectorAll(".tabs a")];
    const finder = document.querySelector(".finder");
    if (!finder || !tabs.length) return;
    const filter = document.createElement("button");
    filter.setAttribute("aria-label", "Filtra agenda");
    filter.innerHTML = icon("settings-2");
    filter.onclick = (e) => {
      e.preventDefault();
      const sheet = document.createElement("dialog");
      sheet.className = "filters-sheet";
      sheet.innerHTML =
        '<div class="between"><h3>Filtra agenda</h3><button>Chiudi</button></div>';
      sheet.querySelector("button").onclick = () => sheet.dismiss();
      for (const tab of tabs) {
        const option = document.createElement("button");
        option.className = "between";
        option.textContent = tab.textContent;
        if (tab.classList.contains("active")) option.innerHTML += icon("check");
        option.onclick = () => {
          sheet.close();
          tab.click();
        };
        sheet.append(option);
      }
      sheet.onclose = () => sheet.remove();
      document.body.append(sheet);
      openPanel(sheet);
    };
    if (typeof HTMLDialogElement !== "undefined") finder.append(filter);
  }
}
function tour() {
  const steps = [
    [
      "La tua giornata",
      "In Oggi tocca una data o scorri la settimana. Le schede iniziali usano dati di esempio.",
    ],
    [
      "Personalizza il Registro",
      "Tocca la matita nel Registro per spostare le schede e scegliere tra Mini e Larga.",
    ],
    [
      "Accedi ai tuoi dati",
      "Apri Il mio registro nel Menu. Accedi sul portale, poi tocca Leggi dati. Con Mantieni l’accesso puoi usare Chiudi e ritrovare la sessione.",
    ],
  ];
  const box = document.createElement("aside");
  box.className = "card guide";
  box.setAttribute("aria-live", "polite");
  function draw(i) {
    box.innerHTML =
      "<small>Guida · " +
      (i + 1) +
      " di 3</small><h3>" +
      steps[i][0] +
      "</h3><p>" +
      steps[i][1] +
      '</p><div class="between"><button>Salta</button><button>' +
      (i === 2 ? "Fine" : "Avanti") +
      "</button></div>";
    const [skip, next] = box.querySelectorAll("button");
    skip.onclick = () => {
      demo.set("guided040", true);
      box.remove();
    };
    next.onclick = () => {
      if (i === 2) skip.click();
      else draw(i + 1);
    };
  }
  draw(0);
  return box;
}
