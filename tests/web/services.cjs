const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const url = pathToFileURL(path.resolve("app/src/main/assets/index.html")).href;
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [390, 320, 430]) {
      const p = await b.newPage({
        deviceScaleFactor: process.env.SCREENSHOTS ? 3 : 1,
        viewport: { width, height: 844 },
        reducedMotion: "reduce",
        colorScheme: width === 430 ? "dark" : "light",
      });
      p.setDefaultTimeout(2500);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(url + "#menu");
      const to = async (route) => {
        await p.evaluate((route) => navigate("#" + route), route);
      };
      const link = async (route) => {
        await p.locator(`a[href="#${route}"]`).first().click();
      };
      const check = async (route) => {
        const result = await p.evaluate(() => ({
          w: document.body.scrollWidth,
          content: document.querySelector("main").innerText,
          hrefs: [...document.querySelectorAll('a[href^="#"]')].map((a) =>
            a.hash.slice(1),
          ),
          days: !!document.querySelector(".days"),
        }));
        assert.equal(result.w, width, route);
        assert.ok(
          result.content.trim() && !/undefined|NaN|�/.test(result.content),
          route,
        );
        assert.ok(
          !result.days || route.startsWith("oggi"),
          route + " unexpectedly fell back to Oggi",
        );
        assert.deepEqual(errors, []);
        return result.hrefs;
      };
      const shots = [
        "menu",
        "mensa",
        "pagamenti",
        "notifiche",
        "pls/firme",
        "medie",
        "assenze/stat",
        "badge",
        "profilo",
        "scrutini",
        "extra",
        "colloqui/generali",
        "documento/2",
      ];
      const queue = new Set(["menu", "oggi", "registro", "didattica", "shop"]);
      for (const route of queue) {
        if (route.startsWith("oggi/")) continue;
        await to(route);
        const targets = await check(route);
        if (width === 390 && process.env.SCREENSHOTS && shots.includes(route))
          await p.screenshot({ animations: "disabled",
            path: "docs/screenshots/demo/" + route.replace("/", "-") + ".png",
          });
        for (const t of targets) queue.add(t);
        assert.ok(queue.size < 240);
      }
      console.log(width, queue.size, "routes");
      const referenceRoutes = [
        ...require("node:fs")
          .readFileSync("docs/rea/copertura.md", "utf8")
          .matchAll(/\x60#([a-z0-9/]+)\x60/g),
      ].map((m) => m[1]);
      assert.equal(referenceRoutes.length, 73);
      for (const route of referenceRoutes)
        assert.ok(queue.has(route), route + " unreachable");
      const click = (sel) => p.locator(sel).first().click();
      const see = async (text) =>
        assert.ok((await p.locator("main").innerText()).includes(text), text);
      await to("mensa/30");
      await click("[data-local=meal30]");
      await p.reload();
      await see("28,00");
      await click(".meal-report summary");
      assert.match(await p.innerText(".meal-report"),/1 pasto · 4,00/);
      assert.equal(await p.locator(".meal-report a").count(),4);
      await link("calendario/10");
      await see("4,00");
      await link("mensa/30");
      await link("mensa/35");
      await see("novembre");
      await link("mensa/30");
      await click("[data-local=meal30]");
      await see("32,00");
      await to("pagamenti");
      await link("pagamento/0");
      await link("pagonline/0");
      assert.match(await p.innerText(".tool-sheet"),/non trasferisce denaro/);
      await click(".proceed");
      await click("[data-local=paid0]");
      await see("Ricevuta dimostrativa");
      await link("pagamenti/storico");
      await see("27,00");
      await to("pls/firme");
      await link("documento/1");
      await click("[data-local=signed]");
      await to("pls");
      await see("Firmato nella demo");
      await to("colloqui/generali");
      await click("[data-local=overall]");
      await link("colloqui/prenotati");
      await see("Annulla prenotazione");
      await to("registro");
      await see("Colloquio generale");
      await to("notifiche");
      await p.locator("[data-pref=notify0]").check();
      await p.reload();
      assert.ok(await p.locator("[data-pref=notify0]").isChecked());
      await to("accesso");
      await click("[data-role=family]");
      await see("Famiglia");
      await to("bacheca/evoluta");
      await link("circolare/1");
      await click("[data-local=reply]");
      await see("Revoca partecipazione");
      await link("risposta");
      await p.locator("select").selectOption("no");
      await click("#answer button");
      await p.waitForURL("**#circolare/1");
      await see("Non partecipo");
      await to("extra");
      await link("lettura/0");
      await click("[data-local=fav0]");
      await p.goBack();
      await link("extra/salvati");
      await see("Come si calcola");
      assert.deepEqual(errors, []);
      await p.close();
      console.log(width, "OK");
    }
  } finally {
    await b.close();
  }
})();
