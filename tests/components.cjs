const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const reduced of [false, true]) {
      const page = await browser.newPage({
        viewport: { width: 375, height: 812 },
        reducedMotion: reduced ? "reduce" : "no-preference",
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(
        pathToFileURL(path.resolve("app/src/main/assets/index.html")).href +
          "#oggi",
      );
      await page.evaluate(async () => {
        for (const face of document.fonts)
          if (
            ["Gilroy", "BentonSansPro", "cvv_icons", "gs_icons"].includes(
              face.family,
            )
          )
            await face.load();
      });
      for (const route of [
        "registro",
        "menu",
        "oggi",
        "didattica",
        "registro",
      ]) {
        await page.locator('nav a[href="#' + route + '"]').click();
      }
      await page.waitForFunction(
        () => {
          const a = document.querySelector("nav a.active"),
            p = document.querySelector(".selection");
          return (
            a &&
            p &&
            a.offsetLeft === p.offsetLeft &&
            a.offsetWidth === p.offsetWidth
          );
        },
        null,
        { timeout: 3000 },
      );
      assert.equal(await page.locator("nav .inside").count(), 4);
      await page.evaluate(() => navigate("#lezioni"));
      const search = page.getByRole("searchbox");
      await search.fill("inglese");
      assert.equal(await page.locator(".timeline .lesson:visible").count(), 1);
      await search.fill("inesistente");
      assert.ok(await page.locator("#no-results").isVisible());
      await search.fill("");
      assert.equal(await page.locator(".timeline .lesson:visible").count(), 4);
      await page.evaluate(() => navigate("#voto/3"));
      assert.equal(
        await page.locator(".grade-detail .badge").innerText(),
        "5-",
      );
      assert.deepEqual(errors, []);
      console.log("OK", reduced ? "reduced" : "normal");
      await page.close();
    }
  } finally {
    await browser.close();
  }
})();
