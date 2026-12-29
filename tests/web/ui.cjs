const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [390, 320, 430]) {
      const p = await b.newPage({
        deviceScaleFactor: process.env.SCREENSHOTS ? 3 : 1,
        viewport: { width, height: 844 },
      });
      p.setDefaultTimeout(3500);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(
        pathToFileURL(path.resolve("app/src/main/assets/index.html")).href,
      );
      const check = async (name) => {
        await p.evaluate(() => Promise.all(
          document.getAnimations().filter(a => a.id === "route").map(a => a.finished),
        ));
        if (process.env.SCREENSHOTS && width === 390)
          await p.screenshot({ animations: "disabled", path: "docs/screenshots/demo/" + name + ".png" });
        assert.equal(
          await p.evaluate(() => document.body.scrollWidth),
          width,
          name,
        );
        assert.deepEqual(errors, []);
      };
      const open = async (target) => {
        await p
          .locator('a[href="#' + target + '"]')
          .first()
          .click({ timeout: 2000 });
      };
      await p.locator(".splash").waitFor({ state: "detached", timeout: 5000 });
      await check("oggi");
      const swipe = async (selector) => {
        await p.locator(selector).evaluate((el) => {
          const finger = new Touch({
            identifier: 1,
            target: el,
            clientX: 240,
            clientY: 100,
          });
          el.dispatchEvent(
            new TouchEvent("touchstart", { bubbles: true, touches: [finger] }),
          );
          const end = new Touch({
            identifier: 1,
            target: el,
            clientX: 70,
            clientY: 100,
          });
          el.dispatchEvent(
            new TouchEvent("touchend", {
              bubbles: true,
              changedTouches: [end],
            }),
          );
        });
      };
      await swipe(".days");
      await p.locator('[data-day="37"].active').waitFor({ timeout: 2000 });
      await check("novembre");
      await swipe("main");
      await p.locator('[data-day="38"].active').waitFor({ timeout: 2000 });
      await open("oggi");

      await p.locator('[data-day="29"]').click();
      await p.getByText("Assenza giornaliera").waitFor({ timeout: 2000 });
      await open("registro");
      await check("registro");
      await open("voti");
      await check("voti");
      await open("voti/materie");
      await check("materie");
      await open("materia/1");
      await check("matematica");
      await open("voto/3");
      await check("voto");
      const back = async (target) => {
        await p
          .getByRole("link", { name: "Indietro" })
          .click({ timeout: 2000 });
        await p.waitForURL("**#" + target, { timeout: 2000 });
      };
      await back("materia/1");
      await back("voti/materie");
      await back("registro");
      await open("assenze");
      await check("assenze");
      await open("assenze/stat");
      await check("stat");
      await back("registro");
      await p.goBack();
      await p.locator('[data-day="29"].active').waitFor({ timeout: 2000 });
      await open("didattica");
      await open("lezioni");
      await p.locator(".lesson summary").first().click();
      await p
        .getByText("Confronto fra i comuni italiani", { exact: false })
        .waitFor({ timeout: 2000 });
      await check("lezioni");
      await back("didattica");
      await open("agenda");
      await back("didattica");
      assert.equal(await p.locator(".function-tiles a").count(), 13);
      await open("compiti");
      await open("materiali");
      await p.locator("summary").first().click();
      await check("materiali");
      await back("didattica");
      await open("agenda");
      await open("agenda/Evento");
      assert.equal(await p.locator("main .card").count(), 2);
      await check("agenda");
      await back("didattica");
      await open("menu");
      await open("bacheca");
      await p.locator("#hide").check();
      assert.equal(await p.locator("main .row").count(), 3);
      await open("avviso/42");
      await p.locator("[data-join]").click();
      await p.reload();
      assert.equal(
        await p.locator("[data-join]").innerText(),
        "Rimuovi adesione",
      );
      await p.locator("[data-join]").click();
      await back("bacheca");
      assert.equal(await p.locator(".mail.read").count(), 1);
      await check("bacheca");
      await back("menu");
      await open("colloqui");
      await p.locator("summary").first().click();
      await p.locator("select").first().selectOption("1");
      await check("colloqui");
      await p.locator("[data-book] button").first().click();
      await p.reload();
      assert.match(await p.locator("main").innerText(), /Prenotato alle 09:15/);
      await p.locator("[data-cancel]").click();
      await p.reload();
      assert.match(await p.locator("main").innerText(), /Nessun colloquio/);
      await check("prenotati");
      await back("menu");
      await open("menu");
      await open("shop");
      await p.locator("[data-book-id]").first().click();
      await open("shop/carrello");
      await check("shop");
      const cover = await p.locator(".cover").boundingBox();
      const book = await p.locator(".grow h3").boundingBox();
      assert.ok(cover.width >= 50 && cover.x + cover.width <= book.x);
      assert.match(await p.locator("main").innerText(), /24,90/);
      await p.locator("[data-book-id]").first().click();
      assert.match(await p.locator("main").innerText(), /vuoto/);
      await open("registro");
      await open("assenze");
      await open("assenze/libretto");
      await check("libretto");
      await p.locator("[data-excuse] button").first().click();
      await p.reload();
      await open("assenze/0");
      assert.equal(await p.locator(".absence .ok").count(), 2);
      await open("assenze/libretto");
      await p.locator("[data-reset]").click();
      await open("assenze/0");
      assert.equal(await p.locator(".absence .ok").count(), 1);
      await back("registro");
      await open("menu");
      await open("impostazioni");
      await check("temi");
      const mode = async (name) =>
        p.locator("[data-mode=" + name + "]").click({ timeout: 2000 });
      const appearance = async (value) =>
        p
          .locator("html[data-appearance=" + value + "]")
          .waitFor({ timeout: 2000 });
      await mode("dark");
      await p.reload();
      await appearance("dark");
      await check("scuro");
      await back("menu");
      await open("registro");
      await check("registro-scuro");
      await open("oggi");
      await check("oggi-scuro");
      await open("menu");
      await open("impostazioni");
      await mode("light");
      await appearance("light");
      await p.emulateMedia({ colorScheme: "dark" });
      await mode("system");
      await appearance("dark");
      await p.emulateMedia({ colorScheme: "light" });
      await appearance("light");
      await back("menu");
      await open("registro");
      await open("personalizza");
      await p.locator('[data-tile="absence"] [data-move="-1"]').click();
      await p.locator('[data-show="next"]').uncheck();
      await check("personalizza");
      await back("registro");
      await p.reload();
      assert.equal(
        await p.locator("[data-panel]").first().getAttribute("data-panel"),
        "absence",
      );
      assert.equal(await p.locator('[data-panel="next"]').count(), 0);
      await open("personalizza");
      await p.locator("#reset-layout").click();
      await back("registro");
      await open("oggi");
      await p.locator("[data-task='30']").click();
      await open("didattica");
      await open("compiti");
      await open("compiti/done");
      await p.reload();
      assert.equal(await p.locator("[data-subject]").count(), 1);
      await p.locator("#pick").selectOption("Matematica");
      await check("compiti");
      await p.locator("[data-task='30']").click();
      assert.ok(await p.locator(".no-tasks").isVisible());
      await back("didattica");
      await open("agenda");
      await p.locator("input[type=search]").fill("museo");
      assert.equal(await p.locator("main .card:visible").count(), 1);
      await check("cerca");
      await back("didattica");
      await open("menu");
      await open("bacheca");
      await p.locator("input[type=search]").fill("inesistente");
      assert.ok(await p.locator("#no-results").isVisible());
      await back("menu");
      await open("note");
      await open("note/disciplinari");
      assert.match(await p.locator("main").innerText(), /Nessuna nota/);

      await p.close();
      console.log(width, "OK");
    }
  } finally {
    await b.close();
  }
})();
