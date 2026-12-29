const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

const map = fs.readFileSync("docs/rea/copertura.md", "utf8");
const pairs = Array.from(map.matchAll(/^\| `(\w+)` \| `(#[^`]+)`/gm));
const version = fs.readFileSync("app/build.gradle","utf8").match(/versionName '([^']+)'/)[1];
const targets = [...new Set(pairs.map(m => m[2]))];
assert.equal(targets.length, 61);
assert.equal(new Set(pairs.map(m => m[1])).size, 73);

(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  const errors = [];
  try {
    for (const [width, height, colorScheme] of [[390,845,"dark"],[320,700,"light"],[430,932,"dark"]]) {
      const p = await b.newPage({
        deviceScaleFactor: process.env.AUDIT_DIR ? 3 : 1,
        viewport:{width,height},colorScheme,reducedMotion:"reduce"});
      p.on("pageerror", e => errors.push(e.message));
      await p.goto(pathToFileURL(path.resolve("app/src/main/assets/index.html")).href);
      await p.locator(".splash").waitFor({state:"detached",timeout:6000});
      await p.evaluate(() => document.fonts.ready);
      const today = await p.innerText("main");
      for (const hash of targets) {
        const result = await p.evaluate(hash => {
          history.replaceState(null,"",hash);
          render();
          const main = document.querySelector("main");
          return {text:main.innerText.trim(), width:document.body.scrollWidth,
            appearance:document.documentElement.dataset.appearance,
            heading:document.querySelector("header").innerText.split("\n")[0]};
        },hash);
        if (!result.text && !(await p.locator("main svg,main img,main canvas").count()))
          errors.push([width,hash,"empty"]);
        if (hash !== "#oggi" && result.text === today.trim()) errors.push([width,hash,"fallback"]);
        if (result.width !== width || result.appearance !== colorScheme)
          errors.push([width,hash,result.width,result.appearance]);
        if (process.env.AUDIT_DIR && width === 390) {
          await p.evaluate(() => {document.getAnimations().forEach(x=>x.cancel());window.scrollTo(0,0)});
          await p.screenshot({ animations: "disabled", path:path.join(process.env.AUDIT_DIR,hash.slice(1).replaceAll("/","-")+".png")});
        }
      }
      console.log(width,colorScheme,targets.length);
      await p.evaluate(() => {history.replaceState(null,"","#profilo"); render()});
      await p.click('main a[href="#impostazioni"]');
      await p.waitForSelector('main a[href="#versione"]');
      assert.ok((await p.innerText("main")).includes(version));
      await p.locator('a[href="#versione"]').first().click();
      await p.waitForSelector('a[href="#confronto"]');
      assert.ok((await p.innerText("main")).includes(version));
      await p.click('a[href="#inventario"]');
      await p.waitForSelector('header a[href="#versione"]');
      assert.match(await p.innerText("main"), /517 file verificati/);
      assert.equal(await p.evaluate(() => document.body.scrollWidth),width);
      await p.click('a[href="#confronto"]');
      await p.waitForSelector('body[data-screen="confronto"]');
      await p.waitForSelector('header a[href="#versione"]');
      assert.match(await p.innerText("main"), /13 riquadri/);
      assert.equal(await p.evaluate(() => document.body.scrollWidth),width);
      await p.close();
    }
    assert.deepEqual(errors,[]);
  } finally { await b.close(); }
})();
