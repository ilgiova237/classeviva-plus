const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");
const path=require("node:path");
(async()=>{
 const browser=await chromium.launch({channel:"chrome"});
 try{
  for(const reduced of [false,true]){
   const page=await browser.newPage({offline:true,reducedMotion:reduced?"reduce":"no-preference",
    colorScheme:reduced?"dark":"light",viewport:{width:reduced?320:390,height:820}});
   page.setDefaultTimeout(5000);
   const visit=file=>page.goto(pathToFileURL(path.resolve("app/src/main/assets/"+file+".html")).href);
   await visit("index");
   if(!reduced){
    await page.waitForFunction(()=>document.querySelector(".splash canvas")?.width===innerWidth);
    await page.keyboard.press("Escape");
   }
   assert.equal(await page.locator(".splash").count(),0);
   await page.reload();
   assert.equal(await page.locator(".splash").count(),0);
   const state=await page.evaluate(async()=>{
    const rect=()=>document.querySelector("nav .selection").getBoundingClientRect();
    const start=rect();
    navigate("#menu");
    const goal=document.querySelector("nav a.active").getBoundingClientRect();
    const samples=[];
    for(let i=0;i<55;i++){
      await new Promise(requestAnimationFrame);
      const r=rect();
      samples.push([r.x,r.width]);
      if(Math.abs(r.x-goal.x)<1 && Math.abs(r.width-goal.width)<1)break;
    }
    const style=getComputedStyle(document.querySelector("nav"));
    const root=getComputedStyle(document.documentElement);
    const colors=["--grade-bg","--low-bg","--cv-error","--cv-ok","--red"].map(key=>root.getPropertyValue(key).trim());
    return {start:start.x,goal:goal.x,width:goal.width,samples,colors,blur:style.backdropFilter,
       gap:root.getPropertyValue("--cv-gap").trim(),dark:toolUI.ctx().dark,compact:toolUI.ctx().compact};
   });
   assert.equal(state.compact,reduced);
   assert.equal(state.dark,reduced);
   assert.equal(state.gap,reduced?"8px":"12px");
   assert.deepEqual(state.colors,reduced?
     ["#527f1a","#ad0000","#ffaaaa","#c5e886","#ad0000"]:
     ["#d0e2ad","#fac1c1","#ad1717","#4b7100","#d00000"]);
   assert.ok(state.colors.every(c=>c.startsWith("#")));
   assert.match(state.blur,/blur/);
   assert.ok(state.goal>state.start);
   assert.ok(Math.abs(state.samples.at(-1)[0]-state.goal)<1);
   if(reduced)assert.equal(state.samples.length,1);
   else assert.ok(state.samples.some(([,w])=>w>state.width+1));
   await visit("live");
   const payload={identity:"test",profile:"Demo",grades:[],agenda:[],lessons:[],homework:[],absences:[],notes:[]};
   await page.evaluate(s=>receive(s,"09:00","light",true),Buffer.from(JSON.stringify(payload)).toString("base64"));
   await page.click('nav [href="#register"]');
   const animations=await page.evaluate(()=>{
     editDashboard();
     return document.querySelector(".tile-line").getAnimations().map(anim=>anim.animationName);
   });
   assert.equal(animations.includes("tile-ready"),!reduced);
   console.log("Intro, nav, tema e schede OK",reduced?"reduced":"normal");
   await page.close();
  }
 }finally{await browser.close()}
})();
