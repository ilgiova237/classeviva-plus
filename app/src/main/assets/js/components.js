// Asset names follow the 7402 manifest. Glyph assignments are visual matches.
const schoolGlyphs = {
  history: "sf1da",
  institution: "sf19c",
  camera: "sf030",
  support: "sf590",
  lesson: "sf51c",
  marks: "sf03a",
  book: "sf02d",
  chart: "sf201",
  document: "sf15b",
  pencil: "sf303",
  payment: "sf09d",
  refresh: "sf021",
  rocket: "sf135",
  dashboard: "sf61b",
  pin: "sf08d",
  globe: "sf0ac",
  mail: "ff0e0",
  "mail-open": "ff2b6",
  circle: "ff111",
  "check-circle": "ff058",
  "grip-vertical": "sf58e",
  search: "sf002",
  filter: "sf0b0",
  files: "ff0c5",
  receipt: "sf543",
  maximize: "sf065",
  "scan-line": "sf029",
  star: "ff005",
  calendar: "c09",
  "calendar-days": "c13",
  "book-user": "c0d",
  "notebook-tabs": "c0a",
  "graduation-cap": "c06",
  "shopping-bag": "g29",
  menu: "c0e",
  "pen-line": "c21",
  "arrow-right": "c11",
  "chevron-right": "g05",
  "chevron-left": "g02",
  "chevron-down": "g04",
  "chevron-up": "g03",
  check: "g06",
  "circle-alert": "c0f",
  "user-round": "g07",
  "id-card": "c0d",
  "book-open": "g1b",
  clock: "c18",
  settings: "c1a",
  "chart-column": "g27",
  "layout-grid": "g22",
  "list-checks": "c3f",
  users: "g10",
  "file-text": "g11",
  folder: "g15",
  utensils: "c1c",
  wallet: "c35",
  bell: "c25",
  database: "c26",
  shield: "c07",
  info: "g18",
  "settings-2": "g2a",
};
function schoolIcon(key) {
  if (key === "dashboard")
    return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="7" cy="7" r="6"/><circle cx="19" cy="5" r="3.5"/><circle cx="6" cy="19" r="3.5"/><path d="M10 10Q18 7 19 14L21 18A3 3 0 1 1 16 21L14 17Z"/></svg>';
  const code = schoolGlyphs[key];
  if (!code) return icons[key];
  const face = {
    c: "cvv_icons",
    g: "gs_icons",
    f: "font_awesome_regular",
    s: "font_awesome_solid",
  }[code[0]];
  const point = code.length === 3 ? "e9" + code.slice(1) : code.slice(1);
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" class="school-icon"><text x="12" y="12" text-anchor="middle" dominant-baseline="central" fill="currentColor" font-family="' +
    face +
    '" font-size="21" font-weight="400">&#x' +
    point +
    ";</text></svg>"
  );
}

// The two edges follow separate springs. Retain velocity across rapid taps.
const capsule = (() => {
  let left = 0,
    right = 0,
    vl = 0,
    vr = 0,
    frame = 0,
    last = 0;
  return function select(bar, index) {
    cancelAnimationFrame(frame);
    if (index < 0) {
      last = 0;
      return;
    }
    const links = [...bar.querySelectorAll("a")];
    const pill = document.createElement("span");
    pill.className = "selection";
    pill.setAttribute("aria-hidden", "true");
    bar.prepend(pill);
    const target = links[index];
    const width = target.offsetWidth;
    const goal = target.offsetLeft;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Read layout once. The outside and inside layers share the same moving edges.
    const cells = links.map((a) => [a, a.offsetLeft, a.offsetWidth]);
    pill.style.left="0";
    pill.style.width=width+"px";
    pill.style.transformOrigin="left center";
    const draw = () => {
      const scaleX = Math.max(.7, (right-left)/Math.max(1,width));

      const stretch = Math.min(1, Math.abs(right - left - width) / Math.max(1,width));
      pill.style.transform = "translateX("+left+"px) scale("+scaleX+","+(1-.13*stretch)+")";
      for (const [a, x, w] of cells) {
        const insetL = Math.max(0, left - x);
        const insetR = Math.max(0, x + w - right);
        const lo = Math.max(0, Math.min(w, left - x)),
          hi = Math.max(0, Math.min(w, right - x));
        a.style.setProperty(
          "--outside",
          "polygon(0 0," +
            lo +
            "px 0," +
            lo +
            "px 100%," +
            hi +
            "px 100%," +
            hi +
            "px 0,100% 0,100% 100%,0 100%)",
        );
        a.style.setProperty(
          "--clip",
          "inset(0 " + insetR + "px 0 " + insetL + "px round 32px)",
        );
      }
    };
    for (const a of links) {
      const copy = document.createElement("span");
      copy.className = "inside";
      copy.setAttribute("aria-hidden", "true");
      copy.innerHTML = a.innerHTML;
      const outer = document.createElement("span");
      outer.className = "outside";
      outer.append(...a.childNodes);
      a.append(outer, copy);
      if (a === target) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
    function finish() {
      left = goal;
      right = goal + width;
      vl = vr = 0;
      last = performance.now();
      draw();
    }
    if (!last || reduced || !width || bar.inert) {
      finish();
      return;
    }
    draw();
    const forward = goal > left;
    last = performance.now();
    function step(now) {
      let dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      while (dt > 0) {
        const h = Math.min(0.008, dt);
        vl += ((goal - left) * (forward ? 320 : 520) - vl * 34) * h;
        vr += ((goal + width - right) * (forward ? 520 : 320) - vr * 34) * h;
        left += vl * h;
        right += vr * h;
        dt -= h;
      }
      if (
        Math.abs(goal - left) + Math.abs(goal + width - right) < 0.2 &&
        Math.abs(vl) + Math.abs(vr) < 4
      )
        return finish();
      draw();
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  };
})();
window.addEventListener("resize", () => {
  const bar = document.querySelector("nav");
  bar.querySelectorAll(".inside,.selection").forEach((el) => el.remove());
  bar
    .querySelectorAll(".outside")
    .forEach((el) => el.replaceWith(...el.childNodes));
  capsule(
    bar,
    [...bar.querySelectorAll("a")].findIndex((a) =>
      a.classList.contains("active"),
    ),
  );
});

// Preserve the selected date or tab position across replacement of the header.
let stripPosition;
function moveStrip() {
  const item = document.querySelector(
    "body[data-screen=today] .days .chosen,.days .chosen b,.days .active b,.tabs a.active",
  );
  const prev = stripPosition;
  stripPosition = null;
  if (!item) return;
  const box = item.getBoundingClientRect();
  const date = !!item.closest(".days");
  stripPosition = { date, x: box.left, width: box.width };
  if (
    !prev ||
    date !== prev.date ||
    !box.width ||
    !item.animate ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const delta = prev.x - box.left;
  if (Math.abs(delta) < 1) return;
  item.animate(
    [
      {
        transform:
          "translateX(" + delta + "px) scaleX(" + prev.width / box.width + ")",
      },
      { transform: "none" },
    ],
    {
      duration: 255,
      easing: "cubic-bezier(.2,0,0,1)",
      pseudoElement: "::before",
    },
  );
}
function openPanel(sheet) {
  const handle = document.createElement("div");
  handle.className = "panel-handle";
  handle.setAttribute("aria-hidden", "true");
  sheet.prepend(handle);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let start,
    offset = 0,
    closing = false;
  const move = (y) => (sheet.style.transform = "translateY(" + y + "px)");
  const close = () => {
    if (closing) return;
    closing = true;
    if (reduce.matches || !sheet.animate) return sheet.close();
    sheet.classList.add("leaving");
    sheet.animate(
      [
        { transform: "translateY(" + offset + "px)" },
        { transform: "translateY(100%)" },
      ],
      { duration: 195, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" },
    ).onfinish = () => sheet.close();
  };
  sheet.dismiss = close;
  sheet.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  sheet.onclick = (e) => {
    if (e.target === sheet && e.clientY < sheet.getBoundingClientRect().top)
      close();
  };
  handle.onpointerdown = (e) => {
    if (closing) return;
    handle.setPointerCapture(e.pointerId);
    start = e.clientY;
  };
  handle.onpointermove = (e) => {
    if (start === undefined) return;
    offset = Math.max(0, e.clientY - start);
    move(offset);
  };
  handle.onpointerup = handle.onpointercancel = (e) => {
    start = undefined;
    if (
      e.type === "pointerup" &&
      offset > Math.min(sheet.offsetHeight * 0.24, 95)
    )
      return close();
    if (!reduce.matches && sheet.animate)
      sheet.animate(
        [{ transform: "translateY(" + offset + "px)" }, { transform: "none" }],
        { duration: 200, easing: "ease-out" },
      );
    offset = 0;
    move(0);
  };
  sheet.showModal();
}

function functionTiles(live) {
  const tiles = [
    ["grades", "voti", "Valutazioni", "marks"],
    ["board", "bacheca", "Bacheca", "pin"],
    ["results", "scrutini", "Scrutini", "chart"],
    ["absences", "assenze", "Assenze", "user-round"],
    ["notes", "note", "Note", "pencil"],
    ["agenda", "agenda", "Agenda", "book"],
    ["lessons", "lezioni", "Lezioni", "lesson"],
    ["homework", "compiti", "Compiti/<br>Materiali", "document"],
    ["ministerial", "bacheca/ministero", "Bacheca<br>Ministeriale", "institution"],
    ["talks", "colloqui", "Colloqui", "users"],
    ["payments", "pagamenti", "PagoOnline", "payment"],
    ["schoolWeb", "portale", "ClasseViva<br>Web", "globe"],
    ["previousYear", "precedente", "Vai all’anno<br>precedente", "history"],
  ];
  return (
    '<div class="function-tiles">' +
    tiles
      .map(
        ([key, demo, label, icon]) =>
          '<a class="card" href="#' +
          (live ? key : demo) +
          '">' +
          schoolIcon(icon) +
          "<b>" +
          label +
          "</b></a>",
      )
      .join("") +
    "</div>"
  );
}

function workSwitch(materials) {
  return '<div class="work-switch">' + ["compiti","materiali"].map((key,i) =>
    '<a href="#'+key+'" '+(!!i===materials?'aria-current="page"':'')+'>'+
      (i?"Materiali":"Compiti")+'</a>').join("")+'</div>';
}

function extraCover(live) {
  const phones = ["Ripassa","Prova 2","I miei appunti"].map((title,i) =>
    '<div class="mini-phone"><b>'+title+'</b><i></i>'+
      (i===0?'<div class="mini-book">'+schoolIcon("book-open")+'</div>':
        '<strong>'+(i===1?"√ 16 = ?":"49")+'</strong><i></i><i></i><i></i>')+
      '<em></em></div>').join("");
  return '<section class="extra-cover"><div class="extra-art" aria-hidden="true">'+phones+
    '</div><h2>ClasseViva Extra</h2><p>Un’app separata per studiare con mappe concettuali, esercizi e strumenti di ripasso.</p>'+
    (live ? '<a href="#account">Vai al tuo account</a>' : '<a href="#extra">Esplora le letture della demo</a>') +
    '</section>';
}

// One dot per calendar day. A neutral day only means no event in this reading.
function schoolMonths(records, reference) {
  const startYear = d => d.getFullYear() - (d.getMonth()<8 ? 1 : 0);
  const years = new Set();
  const buckets = new Map();
  for (const [date,kind] of records) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const d = new Date(date+"T12:00:00");
    if (isNaN(d) || d.getDate()!==Number(date.slice(8))) continue;
    years.add(startYear(d));
    const key = date.slice(0,7);
    if (!buckets.has(key)) buckets.set(key,new Map());
    const month=buckets.get(key);
    const day=d.getDate();
    if (!month.has(day)) month.set(day,new Set());
    month.get(day).add(kind);
  }
  if (!years.size) years.add(startYear(reference));
  const names=["Settembre","Ottobre","Novembre","Dicembre","Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto"];
  return [...years].sort((a,b)=>b-a).map(year =>
    '<section class="school-months"><h3>'+year+' / '+(year+1)+'</h3>'+
    names.map((name,i)=>{
      const d=new Date(year,8+i,1);
      const stamp=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
      const data=buckets.get(stamp);
      const days=new Date(year,9+i,0).getDate();
      const dots=Array.from({length:days},(_,j)=>{
        const types=data?.get(j+1);
        return '<i class="'+(!types?'neutral':types.size>1?'multiple':types.values().next().value)+'"></i>';
      }).join("");
      const label=name+" · "+(data?data.size:0)+" giorni con eventi";
      return '<div class="month-stats card" role="img" aria-label="'+label+'"><b>'+name+
        '</b><div class="day-dots" aria-hidden="true">'+dots+'</div></div>';
    }).join("")+'</section>').join("")+
    '<p class="dot-key"><span class="absent">Assenza</span><span class="late">Ritardo</span><span class="out">Uscita</span><span class="multiple">Altro o più eventi</span></p>';
}
