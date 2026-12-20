const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [390, 320, 430]) {
      const p = await b.newPage({ viewport: { width, height: 844 } });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(
        pathToFileURL(path.resolve("app/src/main/assets/index.html")).href,
      );
      const check = async (name) => {
        await p.waitForTimeout(150);
        if (process.env.SCREENSHOTS && width === 390)
          await p.screenshot({ path: "docs/" + name + ".png" });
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
      await open("voti");
      await open("registro");
      await open("assenze");
      await check("assenze");
      await open("assenze/stat");
      await check("stat");
      await p.close();
      console.log(width, "OK");
    }
  } finally {
    await b.close();
  }
})();
