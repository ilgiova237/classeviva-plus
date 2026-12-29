const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url"),
  path = require("node:path");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [320, 390, 430]) {
      const p = await b.newPage({
        deviceScaleFactor: process.env.PREVIEW ? 3 : 1,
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
            [["students/42/didactics/item/1", "<img src=x>"]], "Rossi", "Scienze",
          ],
        ],
        payments: [[day, "Gita", "", "42 €", "42 €", "10 €", false]],
        talks: [],
        notes: [[day,"Nota disciplinare","Docente","Richiamo"],[day,"Annotazione","Docente","Avviso"]],
        averages: true,
        homework: [[day, "Algebra", "Rossi", "Sistemi"]],
        absences: [[day, "Ritardo breve", "Giustificato", ""]],
        messages: [[day, "Avviso", "Docente", "Lettura"]],
        board: [[day, "Circolare", "Da leggere", "Scadenza", [], "1", true, true],
          [day, "Archiviata", "", "", [], "2", false, false]],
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
      const click = async (selector) => {
        if(selector.startsWith("nav ")){
          for(let depth=0;depth<6 && await p.isVisible("body.subpage");depth++)
            await p.click('header a[href="#back"]');
        }
        await p.locator(selector).first().click();
      };
      const snap = async (n) => {
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(500);
        assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
        if (process.env.PREVIEW && width !== 320)
          await p.screenshot({ animations: "disabled",
            path: "../Anteprima-0950/" + n + width + ".png",
          });
      };
      await send(data);
      assert.equal(
        await p.locator('header a[href="cvplus://close"]').count(),
        0,
      );
      assert.ok((await p.innerText("main")).includes("Sistemi"));
      await click(".daily-index button");
      assert.equal(await p.locator("section[data-daily]:visible").count(),1);
      await click(".daily-index button");
      assert.ok(await p.locator("section[data-daily]:visible").count()>=3);
      await click('nav a[href="#menu"]');
      await snap("menu");
      assert.equal(await p.locator('header a[href="cvplus://close"]').count(),width===390?0:1);
      assert.ok(await p.isVisible('a[href="cvplus://second"]'));
      await click('a[href="#services"]');
      await snap("servizi");
      await click('a[href="#payments"]');
      assert.equal(await p.locator(".payment-tabs a").count(),3);
      await click('a[href="#donations"]');
      assert.match(await p.innerText("main"), /iniziative/);
      await click('a[href="#paid"]');
      assert.equal(await p.locator(".row").count(),1);
      await click('a[href="#payments"]');
      await click(".row");
      assert.match(await p.innerText("dialog"),/Versato · 10/);
      await snap("payment");
      await click("dialog button");
      await click('a[href="#back"]');
      await click('a[href="#talks"]');
      assert.ok(await p.isVisible(".service-empty"));
      await snap("talks");
      await send({...data,partial:["talks"]});
      assert.doesNotMatch(await p.innerText("main"), /Nessun colloquio disponibile/);
      await send(data);
      await click('a[href="#back"]');
      await click('a[href="#materials"]');
      assert.match(await p.innerText(".material-folder summary"),/Scienze/);
      await click(".toggle-search");
      await p.fill(".finder input", "lezione");
      await click(".group-folders");
      assert.equal(await p.inputValue(".finder input"), "lezione");
      await click(".toggle-search");
      assert.match(await p.innerText(".material-folder summary"),/Rossi/);
      if (!await p.isVisible(".material-folder .row")) await click(".material-folder summary");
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
        assert.ok(await p.isVisible('a[href="cvplus://categories"]'));
        await click(".data-usage summary");
        await p.waitForSelector(".data-usage progress");
        assert.ok(await p.locator(".data-usage progress").count()>4);
        await send({...data,background:true,alerts:false});
        assert.ok(await p.isVisible('.notice-disabled [href="cvplus://notification-settings"]'));
        await send({...data,partial:["homework"]});
        assert.equal(await p.innerText('[data-section="homework"] strong'),"Lettura parziale");
        assert.ok(await p.isVisible("aside.stale"));
        await snap("partial");
        await send(data);
        assert.equal(await p.locator("aside.stale").count(),0);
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
          if (key === "board") {
            await click(".toggle-search");
            assert.equal(await p.locator("#active-only").evaluate(el=>getComputedStyle(el).appearance),"none");
            await click(".refine summary");
            await p.check('.refine input[value="Da leggere"]');
            assert.equal(await p.innerText(".refine output"),"1 / 2");
            await p.locator('.refine input[type=date]').first().fill("2099-12-31");
            assert.equal(await p.innerText(".refine output"),"0 / 2");
            await click(".refine button");
            assert.equal(await p.innerText(".refine output"),"2 / 2");
            await click(".refine summary");
            await p.check("#active-only");
            assert.equal(await p.locator(".row:visible").count(), 1);
            await snap("board");
          }
          if (key === "homework") {
            await click(".pick-month");
            await snap("months");
            await click('.month-sheet button[data-month="' + day.slice(0,7) + '"]');
            await p.waitForSelector(".month-sheet",{state:"detached"});
            assert.equal(await p.locator(".row:visible").count(),1);
            await click(".pick-subject");
            await p.check('.subject-picker input[value="1"]');
            await snap("picker");
            await click(".subject-picker .action");
            await p.waitForSelector(".subject-picker",{state:"detached"});
            assert.equal(await p.innerText(".pick-subject span"), "Algebra");
            await click('.tabs a[href="#materials"]');
            await snap("materials");
            await click('.tabs a[href="#homework"]');
          }
          if (key === "absences") {
            await click('a[href="#attendance"]');
            assert.ok(await p.isVisible(".attendance-summary"));
            assert.equal(await p.locator(".month-stats").count(),12);
            assert.equal(await p.locator(".day-dots .late").count(),1);
            await snap("monthly");
            await click('.tabs a[href="#absences"]');
            await snap("absences");
          }
          await click(".row");
          await click("dialog button");
        }
        await click('nav a[href="#menu"]');
      }
      await click('nav a[href="#register"]');
      await snap("registro");
      await click(".edit-register");
      await snap("personalizza");
      await click('[data-id="m"] [data-op="down"]');
      await click('[data-id="e"] [data-op="remove"]');
      await click('[data-id="h"][data-op="add"]');
      await click("[data-save]");
      assert.equal(await p.locator("[data-widget]").first().getAttribute("data-widget"),"v");
      assert.equal(await p.locator('[data-widget="e"]').count(),0);
      assert.ok(await p.isVisible('[data-widget="h"]'));
      await click(".edit-register");
      await click("[data-reset]");
      await click("[data-save]");
      assert.equal(await p.locator("[data-widget]").first().getAttribute("data-widget"),"m");
      await click('a[href="#grades/0"]');
      assert.match(await p.innerText(".grade-insight"),/8,00/);
      await click("dialog button");
      assert.match(await p.innerText(".dashboard-mean"), /1 materia\b/);
      await click('a[href="#grades/1"]');
      assert.equal(await p.locator("dialog img").count(), 0);
      await click("dialog button");
      await click('nav a[href="#today"]');
      await snap("oggi");
      await click(".strip-month");
      await click('[data-choice="3"]');
      await click(".school-calendar [data-apply]");
      await p.waitForSelector(".school-calendar",{state:"detached"});
      await send({...data,homework:[[day,"Algebra","Rossi","Sistemi ".repeat(45),"",true]]});
      await click(".read-homework");
      assert.ok(await p.isVisible(".show-description .task-state.done"));
      await click(".read-homework");
      await send(data);
      const quiet = {...data, homework:[], lessons:[], agenda:[], absences:[], notes:[]};
      await send({...quiet,agenda:null,interrupted:["agenda"]});
      assert.match(await p.innerText(".interrupted"), /Agenda/);
      assert.match(await p.innerText("main"), /Lettura incompleta/);
      assert.equal(await p.locator('.interrupted a[href="cvplus://refresh"]').count(),1);
      await send({...quiet,partial:["homework"]});
      assert.match(await p.innerText("main"), /Lettura incompleta/);
      await send(quiet);
      assert.match(await p.innerText("main"), /Nessuna attività disponibile/);
      assert.equal(await p.locator("aside.stale").count(),0);
      await send(data);
      await click('header a[href="#account"]');
      await snap("account");
      await click('a[href="#scan"]');
      assert.ok(await p.isVisible('a[href="cvplus://photo"]'));
      await click('a[href="#back"]');
      await click('main a[href="#preferences"]');
      await p.locator(".appearance img").evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
      await p.check('[name=theme][value=dark]');
      assert.equal(await p.getAttribute("html", "data-appearance"), "dark");
      await p.check('[name=theme][value=default]');
      await click('a[href="#back"]');
      assert.ok(await p.isVisible('a[href="cvplus://digital"]'));
      assert.ok((await p.innerText("header")).includes("Account"));
      await click('nav a[href="#today"]');
      await p.evaluate(() => {
        const touch = (type,y) => document.querySelector("main").dispatchEvent(
          new TouchEvent(type,{bubbles:true,touches:[new Touch({
            identifier:1,target:document.body,clientX:60,clientY:y
          })]}));
        touch("touchstart",10);
        touch("touchmove",130);
      });
      assert.equal(await p.innerText(".pull-label"), "Rilascia per aggiornare");
      assert.ok(await p.isVisible(".pull-label"));
      await p.evaluate(() => document.dispatchEvent(new Event("touchcancel")));
      assert.ok(await p.isHidden(".pull-label"));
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
      assert.equal(await p.locator(".function-tiles a").count(),13);
      for (const key of ["ministerial","schoolWeb","previousYear"]) {
        await click('a[href="#'+key+'"]');
        assert.ok(await p.isVisible('a[href="cvplus://portal"]'));
        await click('a[href="#back"]');
      }
      await click('a[href="#notes"]');
      assert.equal(await p.locator(".row").count(),1);
      assert.ok(await p.isVisible('a[href="#notes/1"]'));
      await click('a[href="#disciplinary"]');
      assert.ok(await p.isVisible('a[href="#notes/0"]'));
      await click('a[href="#back"]');
      await click('a[href="#lessons"]');
      await click(".toggle-search");
      await p.fill("input", "niente");
      assert.ok(await p.isVisible(".no-match"));
      await p.locator(".no-match img").evaluate((img) => img.decode());
      await p.fill("input", "poesia");
      await click(".row");
      await snap("lezione");
      await click(".recap");
      assert.match(await p.innerText(".lesson-summary"),/Poesia/);
      await snap("recap");
      await click(".lesson-summary button");
      await p.waitForSelector("dialog", {state:"detached"});
      await click(".row");
      await p.locator("dialog").evaluate(el =>
        Promise.allSettled(el.getAnimations().map(anim => anim.finished)));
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
      assert.ok(await p.isVisible(".refresh-success"));
      assert.equal(
        await p.locator('header a[href="cvplus://close"]').count(),
        0,
      );
      assert.ok((await p.innerText("main")).includes("Poesia"));
      await click('nav a[href="#register"]');
      await click('a[href="#grades"]');
      await snap("voti");
      assert.ok(await p.isHidden(".finder"));
      await click('a[href="#term-0"]');
      const extra = [day,"Storia","Orale","","9","green","Secondo",9,100];
      await send({...data, grades:[...data.grades,extra]});
      assert.equal(await p.innerText(".grade-tabs .active"),"Primo");
      await send(data);
      assert.equal(await p.locator(".row").count(), 1);
      await click('.tabs a[href="#grades"]');
      await click(".toggle-search");
      await p.selectOption(".section-filter", "1");
      assert.equal(await p.locator(".row:visible").count(), 1);
      await p.selectOption(".section-filter", "0");
      await click('a[href="#subjects"]');
      assert.equal(await p.innerText(".subject-ring"), "8,00");
      await snap("subjects");
      assert.equal(await p.locator(".subject-grid").evaluate(el=>getComputedStyle(el).display),"grid");
      await click('a[href="#subject/0"]');
      assert.match(await p.innerText(".period-cards"), /8,00/);
      await snap("subject");
      await send({...data,grades:[extra,...data.grades]});
      assert.equal(await p.innerText("main h2"),"Italiano");
      await send({...data,grades:[extra]});
      assert.equal(await p.locator(".subject-grid").count(),1);
      await send({...data,grades:null,interrupted:["grades"]});
      assert.match(await p.innerText(".interrupted"), /Valutazioni/);
      await send(data);
      await click('a[href="#subject/0"]');
      assert.equal(await p.locator(".row").count(), 1);
      await click('nav a[href="#didactics"]');
      await click('a[href="#agenda"]');
      assert.ok(await p.isVisible(".agenda-rail .row"));
      await click(".month-picker summary");
      await click('[data-date="' + day + '"]');
      await snap("agenda");
      await click(".agenda-subject");
      await snap("agenda-materia");
      await p.getByRole("button",{name:"Algebra",exact:true}).click();
      await p.waitForSelector(".agenda-sheet",{state:"detached"});
      await click(".toggle-search");
      await p.selectOption(".agenda-kind","lessons");
      assert.equal(await p.locator(".agenda-rail .row:visible").count(),0);
      await p.selectOption(".agenda-kind","homework");
      assert.equal(await p.locator(".agenda-rail .row:visible").count(), 1);
      await click(".jump-today");
      assert.equal(await p.locator(".agenda-rail .row:visible").count(), 3);
      await send({
        ...data,
        agenda: null,
        partial: ["homework"],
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
        assert.equal(await p.innerText('[data-section="homework"] strong'), "Copia parziale");
        await snap("sync-offline");
      }
      await p
        .locator('img[src="images/offline_sticker.svg"]')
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
