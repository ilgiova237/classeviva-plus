const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      offline: true, colorScheme: "dark", reducedMotion: "reduce",
      viewport: { width: 360, height: 780 }, deviceScaleFactor: 3,
      timezoneId: "Europe/Rome",
    });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.clock.setFixedTime(new Date("2026-12-29T10:18:00+01:00"));
    await page.goto(pathToFileURL(path.resolve("app/src/main/assets/live.html")).href);
    const date = "2026-12-29";
    const data = {
      profile: "Studente Demo · Classe 3A", identity: "demo", slot: 1, month: "202612",
      grades: ["Italiano", "Matematica", "Scienze naturali", "Storia e geografia",
        "Lingua e cultura inglese", "Fisica", "Arte", "Educazione fisica"].map((name, i) =>
        [date, name, "Scritto · Primo periodo", "Attività di prova", String(5+i%5),
          i%5 ? "green" : "red", "Primo periodo", 5+i%5, 100]),
      agenda: [[date, "Incontro di classe", "10:30", "Presentazione del progetto di classe"],
        [date, "Fisica", "11:30", "Prova in laboratorio"]],
      homework: ["Scienze naturali", "Lingua e cultura latina", "Lingua e cultura inglese"].map((name,i) =>
        [date, name, "Docente · 13:30", "Ripassare il capitolo 4 e completare gli esercizi sul quaderno. Verificare anche la scheda allegata e preparare le domande per la prossima lezione.", String(i+1), !!i]),
      lessons: [[date, "Matematica", "1ª ora · Docente", "Attività di laboratorio"]],
      absences: [], notes: [], board: [], reports: [],
    };
    await page.evaluate(s => receive(s, "29/12/2026 10:18", "dark", true),
      Buffer.from(JSON.stringify(data)).toString("base64"));
    for (const screen of ["today", "grades", "agenda"]) {
      await page.evaluate(async key => {
        stack = key === "today" ? [key] : ["didactics", key];
        liveRender();
        await document.fonts.ready;
      }, screen);
      await page.waitForSelector("main .row");
      await page.screenshot({
        path: "docs/screenshots/0.9.74/" + screen + ".png",
        animations: "disabled", scale: "device",
      });
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
