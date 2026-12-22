const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url"),
  path = require("node:path");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [320, 390, 430]) {
      const p = await b.newPage({
        viewport: { width, height: 844 },
        reducedMotion: width === 320 ? "reduce" : "no-preference",
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("request", (r) => {
        if (!r.url().startsWith("file:")) errors.push(r.url());
      });
      p.setDefaultTimeout(3000);
      await p.goto(
        pathToFileURL(path.resolve("app/src/main/assets/live.html")).href,
      );
      const day = await p.evaluate(() =>
        new Date().toLocaleDateString("sv-SE"),
      );
      const data = {
        profile: "Sofia · 3A",
        grades: [
          [
            day,
            "Italiano",
            "Orale · Primo periodo",
            "Analisi del testo",
            "8+",
            "green",
            "Primo",
            8,
            100,
          ],
          [day, "Geografia", "Scritto", "<img src=x>", "5", "red"],
        ],
        canOpenSecond: true,
        slot: 1,
        copy: true,
        background: false,
        materials: [
          [
            day,
            "Lezione",
            "Scienze",
            "",
            [["students/42/didactics/item/1", "<img src=x>"]],
          ],
        ],
        payments: [[day, "Gita", "", "42 €"]],
        averages: true,
        homework: [[day, "Algebra", "Rossi", "Sistemi"]],
        absences: [[day, "Ritardo breve", "Giustificato", ""]],
        messages: [[day, "Avviso", "Docente", "Lettura"]],
        board: [[day, "Circolare", "Da leggere", "Scadenza"]],
        agenda: [
          [
            day + "T08:30:00",
            "Laboratorio",
            "08:30 · Scienze",
            "Porta il quaderno",
          ],
        ],
        lessons: [[day, "Italiano", "1ª ora", "Poesia"]],
      };
      const send = async (v) =>
        p.evaluate(
          ([text, theme, keep]) => receive(text, "09:37", theme, keep),
          [
            Buffer.from(JSON.stringify(v)).toString("base64"),
            width === 430 ? "dark" : "light",
            width !== 390,
          ],
        );
      const click = async (selector) => p.locator(selector).first().click();
      const snap = async (n) => {
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(500);
        assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
        if (process.env.PREVIEW && width !== 320)
          await p.screenshot({
            path: "../Anteprima-093/" + n + width + ".png",
          });
      };
      await send(data);
      assert.equal(
        await p.locator('header a[href="cvplus://close"]').count(),
        width === 390 ? 0 : 1,
      );
      assert.ok((await p.innerText("main")).includes("Sistemi"));
      await click('nav a[href="#menu"]');
      await snap("menu");
      assert.ok(await p.isVisible('a[href="cvplus://second"]'));
      await click('a[href="#services"]');
      await snap("servizi");
      await click('a[href="#materials"]');
      await click(".row");
      assert.equal(await p.locator("dialog img").count(), 0);
      assert.equal(
        await p.locator('a[href="cvplus://file/materials/0/0"]').count(),
        1,
      );
      await click("dialog button");
      await click('nav a[href="#menu"]');
      if (width !== 390) {
        await click('a[href="#sync"]');
        assert.equal(await p.innerText('[data-section="grades"] strong'), "Aggiornata");
        assert.ok(await p.isVisible('main a[href="cvplus://refresh"]'));
        await snap("sync");
        assert.ok(await p.isVisible('a[href="cvplus://background"]'));
        await click('nav a[href="#menu"]');
      }
      for (const key of [
        "messages",
        "board",
        "absences",
        "homework",
        "stats",
      ]) {
        await click('a[href="#' + key + '"]');
        if (key === "stats") {
          await p.selectOption("#period", "1");
          assert.ok((await p.innerText("main")).includes("8,00"));
          await snap("medie");
        } else {
          await click(".row");
          await click("dialog button");
        }
        await click('nav a[href="#menu"]');
      }
      await click('nav a[href="#register"]');
      await snap("registro");
      await click('a[href="#grades/1"]');
      assert.equal(await p.locator("dialog img").count(), 0);
      await click("dialog button");
      await click('nav a[href="#today"]');
      await snap("oggi");
      await click('header a[href="#account"]');
      await snap("account");
      assert.ok(await p.isVisible('a[href="cvplus://digital"]'));
      assert.ok((await p.innerText("header")).includes("Account"));
      await click('nav a[href="#today"]');
      await click('[data-day="2"]');
      assert.ok(await p.isVisible('[data-day="2"].chosen'));
      await click('[data-day="3"]');
      await p.setViewportSize({ width: width + 4, height: 844 });
      await p.setViewportSize({ width, height: 844 });
      await p.waitForTimeout(100);
      assert.equal(await p.locator("nav .outside").count(), 4);
      assert.equal(await p.locator("nav .inside").count(), 4);
      assert.ok((await p.innerText("main")).includes("Porta il quaderno"));
      await click('nav a[href="#didactics"]');
      await snap("funzioni");
      await click('a[href="#lessons"]');
      await p.fill("input", "niente");
      assert.ok(await p.isVisible(".no-match"));
      await p.locator(".no-match img").evaluate((img) => img.decode());
      await p.fill("input", "poesia");
      await click(".row");
      await snap("lezione");
      const drag = await p.locator(".panel-handle").boundingBox();
      await p.mouse.move(drag.x + 50, drag.y + 12);
      await p.mouse.down();
      await p.mouse.move(drag.x + 50, drag.y + 126, { steps: 6 });
      await p.mouse.up();
      await p.waitForSelector("dialog", { state: "detached" });
      await click(".row");
      assert.ok(await p.evaluate(() => liveBack()));
      await p.evaluate(() => pending(true));
      await send(data);
      assert.equal(
        await p.locator('header a[href="cvplus://close"]').count(),
        width === 390 ? 0 : 1,
      );
      assert.ok((await p.innerText("main")).includes("Poesia"));
      await click('nav a[href="#register"]');
      await click('a[href="#grades"]');
      await snap("voti");
      await p.selectOption(".section-filter", "1");
      assert.equal(await p.locator(".row:visible").count(), 1);
      await p.selectOption(".section-filter", "0");
      await click('a[href="#subjects"]');
      await click('a[href="#subject/0"]');
      assert.equal(await p.locator(".row").count(), 1);
      await click('nav a[href="#didactics"]');
      await click('a[href="#agenda"]');
      await click('[data-date="' + day + '"]');
      await snap("agenda");
      await send({
        ...data,
        agenda: null,
        offline: true,
        stale: { grades: "09:12" },
        interrupted: ["agenda", "grades"],
      });
      assert.match(await p.innerText("header"), /Offline/);
      assert.ok(await p.isVisible(".stale"));
      assert.ok((await p.innerText("main")).includes("non disponibile"));
      assert.equal(await p.evaluate(() => localStorage.length), 0);
      assert.deepEqual(errors, []);
      await click('nav a[href="#menu"]');
      if (width !== 390) {
        await click('a[href="#sync"]');
        assert.equal(await p.innerText('[data-section="grades"] strong'), "Copia del 09:12");
        assert.equal(await p.innerText('[data-section="agenda"] strong'), "Lettura interrotta");
        assert.equal(await p.innerText('[data-section="lessons"] strong'), "Copia offline");
        assert.equal(await p.locator(".sync-list .current").count(), 0);
        await snap("sync-offline");
      }
      await p
        .locator('img[src="offline_sticker.svg"]')
        .evaluate((img) => img.decode());
      await p.goto(
        pathToFileURL(path.resolve("app/src/main/assets/index.html")).href +
          "#impostazioni",
      );
      await p.waitForSelector(".phone", { timeout: 3000 });
      assert.equal(await p.locator(".phone").count(), 3);
      await p
        .locator(".phone")
        .evaluateAll((images) =>
          Promise.all(images.map((img) => img.decode())),
        );
      assert.deepEqual(errors, []);
      await p.close();
      console.log(width, "OK");
    }
  } finally {
    await b.close();
  }
})();
