const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");
const path=require("node:path");
(async()=>{
  const browser=await chromium.launch({channel:"chrome"});
  try{
    for(const reduced of [false,true]){
      const page=await browser.newPage({offline:true,reducedMotion:reduced?"reduce":"no-preference",
        viewport:{width:390,height:815},colorScheme:reduced?"dark":"light"});
      page.setDefaultTimeout(4500);
      await page.goto(pathToFileURL(path.resolve("app/src/main/assets/live.html")).href);
      const count=await page.evaluate(async()=>{
        const icons=document.createElement("section");
        icons.innerHTML=Object.keys(schoolGlyphs).map(schoolIcon).join("");
        document.body.append(icons);
        const nodes=[...icons.querySelectorAll("text")];
        for(const node of nodes){
          const face=node.getAttribute("font-family");
          const result=await document.fonts.load("21px "+face,node.textContent);
          const box=node.getBBox();
          if(!result.length||box.width<=0||box.height<=0||!getComputedStyle(node).fontFamily.includes(face))
            throw Error("Missing "+face+" "+node.textContent.codePointAt(0));
        }
        icons.remove();
        return nodes.length;
      });
      assert.equal(count,59);
      await page.evaluate(()=>{
        const row=["2026-12-01","Mensa","","",[]];
        liveUpdate({identity:"trial",profile:"Demo",grades:[],agenda:[],board:[row]},"09:00");
        stack=["menu","canteen"];liveRender();
      });
      const tile=page.locator(".school-doc").first();
      await tile.scrollIntoViewIfNeeded();
      const bounds=await tile.boundingBox();
      await page.mouse.move(bounds.x+20,bounds.y+20);
      await page.mouse.down();
      await page.waitForTimeout(210);
      assert.equal(await tile.evaluate(el=>getComputedStyle(el).transform==="none"),reduced);
      await page.mouse.move(2,2);
      await page.mouse.up();
      await page.close();
      console.log(count,"glyphs and card press OK",reduced?"reduced":"normal");
    }
  }finally{await browser.close()}
})();
