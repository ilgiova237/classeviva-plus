const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");
const path=require("node:path");
(async()=>{
 const browser=await chromium.launch({channel:"chrome"});
 try{
  for(const width of [320,390,430]){
   const page=await browser.newPage({offline:true,reducedMotion:"reduce",viewport:{width,height:760}});
   page.setDefaultTimeout(4000);
   const errors=[];
   page.on("pageerror",err=>errors.push(err.message));
   const visit=file=>page.goto(pathToFileURL(path.resolve("app/src/main/assets/"+file+".html")).href);
   await visit("access");
   assert.ok(await page.isVisible('[href="cvplus://identity"]'));
   assert.equal(await page.locator("input").count(),0);
   assert.equal(await page.evaluate(()=>document.body.scrollWidth),width);
   await visit("live");
   const date=await page.evaluate(()=>localDate(new Date()));
   const base={profile:"Test",identity:"demo",slot:1,grades:[],agenda:[],lessons:[],notes:[],
    reports:[[date,"Altro","","","document"],[date,"Pagella","","","report"]],
    absences:[[date,"Ritardo","In attesa",""],[date,"Assenza","Da giustificare",""]],
    board:[[date,"Scuola","","",[]],[date,"Ministero","","Avviso",[],"2",true,true,false,true]],
    talks:[[date,"Rossi","","","Individuale"],[date,"Classe","","","Generale"]],
    homework:[[date,"Italiano","","Lettura","1",false]]};
   const send=d=>page.evaluate(s=>receive(s,"09:00","light",true),Buffer.from(JSON.stringify(d)).toString("base64"));
   const goto=k=>page.evaluate(k=>{stack=["menu",k];liveRender()},k);
   const click=sel=>page.locator(sel).first().click();
   await send(base);
   for(const [key,tab,target] of [["ministerial",null,"board/1"],["reports","results","reports/1"],
     ["absences","justify","absences/1"],["talks",null,"talks/0"],["talks",null,"talks/1"]]){
     await goto(key);
     if(tab)await click('a[href="#'+tab+'"]');
     if(key==="ministerial"||key==="reports")assert.equal(await page.locator("main .row").count(),1);
     if(key==="absences")assert.match(await page.innerText("main"),/In attesa/);
     await click('a[href="#'+target+'"]');
     if(key==="absences")await click("dialog .school-action summary");
     assert.ok(await page.isVisible('dialog [href="cvplus://portal"]'),key);
     if(key==="talks")assert.match(await page.innerText("dialog"),target.endsWith("0")?/individuale/:/generale/);
     assert.equal(await page.evaluate(()=>document.body.scrollWidth),width);
     await click("dialog button");
     await page.waitForSelector("dialog",{state:"detached"});
   }
   const done={...base,homework:[[date,"Italiano","","Lettura","1",true]]};
   await send(done);
   assert.match(await page.innerText(".task-change"),/Svolto/);
   await send({...base,identity:"other"});
   assert.equal(await page.locator(".task-change").count(),0);
   await send({...done,identity:"other",offline:true});
   await goto("ministerial");
   assert.equal(await page.locator('[href="cvplus://portal"]').count(),0);
   assert.deepEqual(errors,[]);
   console.log(width,"OK");
   await page.close();
  }
 }finally{await browser.close()}
})();
