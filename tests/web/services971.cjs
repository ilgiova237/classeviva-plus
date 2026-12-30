const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");
const path=require("node:path");
(async()=>{
 const browser=await chromium.launch({channel:"chrome"});
 try{
  for(const width of [320,390,430]){
   const page=await browser.newPage({offline:true,reducedMotion:"reduce",viewport:{width,height:760}});
   page.setDefaultTimeout(4500);
   const errors=[];
   page.on("pageerror",err=>errors.push(err.message));
   await page.goto(pathToFileURL(path.resolve("app/src/main/assets/live.html")).href);
   const date=await page.evaluate(()=>localDate(new Date()));
   const base={profile:"Oggi",identity:"demo",slot:1,grades:[[date,"Storia","","","7","","I",7,100]],averages:true,
    agenda:[],lessons:[],notes:[],layoutOrder:"mvaselhbtnrg",payments:[[date,"Visita","","","10 €","2 €",false,"8 €"]],
    reports:[[date,"Pagella","","","report","Ammesso",[["Storia","7"]]]],
    absences:[[date,"Ritardo","In attesa",""],[date,"Assenza","Da verificare","","","99"]],
    board:[[date,"Avviso","","",[]],[date,"Mensa","","",[[0,"Menù.pdf"]]]],
    materials:[[date,"Piano di lavoro","","",[]]],
    talks:[[date,"A","","","Individuale","Prenotato",0],[date,"B","","","Generale","Annullato"]],
    homework:[]};
   const pack=v=>Buffer.from(JSON.stringify(v)).toString("base64");
   const send=d=>page.evaluate(s=>receive(s,"09:00","light",true),pack(d));
   const goto=k=>page.evaluate(k=>{stack=["menu",k];liveRender()},k);
   const click=sel=>page.locator(sel).first().click();
   const close=async()=>{await click("dialog button");await page.waitForSelector("dialog",{state:"detached"})};
   await send(base);
   await click('nav a[href="#didactics"]');
   await click('.function-tiles a[href="#results"]');
   assert.ok(await page.isHidden("nav"));
   assert.match(await page.innerText("header"),/Scrutini/);
   await click('header a[href="#back"]');
   assert.ok(await page.isVisible("nav"));
   for(const key of ["register","services","canteen","pls","justify","talks","account","preferences","agenda"]){
     await goto(key);
     assert.equal(await page.evaluate(()=>document.body.scrollWidth),width,key);
   }
   await goto("register");
   assert.equal(await page.locator(".tile-refresh").count(),11);
   assert.match(await page.innerText(".dashboard-sign"),/CV/);
   assert.match(await page.innerText("[data-widget=r]"),/Ammesso/);
   await goto("agenda");
   assert.ok(await page.isHidden('[href="cvplus://tile/range"]'));
   await click(".toggle-search");
   assert.ok(await page.isVisible('[href="cvplus://tile/range"]'));
   await page.evaluate(rows=>showAgendaRange(rows),pack([[date,"A","<img>","Prima"],[date,"B","","Seconda"]]));
   await page.fill("dialog input","prima");
   assert.equal(await page.innerText("dialog output"),"1 / 2");
   assert.equal(await page.locator("dialog img").count(),0);
   await close();
   for(const [key,selector,match] of [["canteen","board/1",/Menù/],["pls","materials/0",/Piano di lavoro/],
      ["results","reports/0",/Storia/],["payments","payments/0",/Residuo/],["grades","grades/0",/7 \/ 10/]]){
     await goto(key);
     await click('main a[href="#'+selector+'"]');
     assert.match(await page.innerText("dialog"),match);
     await close();
   }
   await goto("canteen");
   await page.fill(".document-search","inesistente");
   assert.equal(await page.locator(".school-doc:visible").count(),0);
   await page.fill(".document-search","menù.pdf");
   assert.equal(await page.locator(".school-doc:visible").count(),1);
   await click(".school-views button:nth-child(2)");
   assert.ok(await page.isVisible('.school-links a[href="cvplus://file/board/1/0"]'));
   await click(".school-views button:nth-child(3)");
   assert.ok(await page.isVisible(".school-portal"));
   assert.equal(await page.locator(".school-doc:visible").count(),0);
   await goto("payments");
   assert.match(await page.innerText(".payment-total"),/8,00/);
   await send({...base,payments:[...base.payments,[date,"Libro","","","","",false,"2,25 €"],[date,"Gita","","","","",false,""]]});
   assert.match(await page.innerText(".payment-total"),/10,25/);
   assert.match(await page.innerText(".payment-total"),/2 \/ 3/);
   await goto("justify");
   await page.selectOption(".absence-status","1");
   assert.equal(await page.locator(".event-group:visible").count(),1);
   assert.match(await page.innerText(".section-summary summary"),/1$/);
   await goto("talks");
   await page.selectOption(".meeting-kind","Generale");
   assert.equal(await page.locator(".row:visible").count(),1);
   assert.match(await page.innerText(".section-summary summary"),/1$/);
   await page.selectOption(".meeting-kind","");
   await page.selectOption(".meeting-status","Prenotato");
   assert.equal(await page.locator(".row:visible").count(),1);
   await click('main a[href="#talks/0"]');
   assert.match(await page.innerText("dialog"),/Posti indicati/);
   assert.match(await page.innerText(".booking-guidance"),/modificarla/);
   await close();
   await goto("account");
   assert.ok(await page.isVisible(".privacy-control"));
   await goto("preferences");
   await page.selectOption(".tool-language select","en");
   assert.match(await page.textContent("nav"),/Today/);
   assert.match(await page.innerText("header .account"),/Oggi/);
   await page.selectOption(".tool-language select","it");
   assert.match(await page.textContent("nav"),/Oggi/);
   const pending={...base,absences:[[date,"Assenza","In attesa","","1"]],talks:[[date,"A","","","Individuale","Prenotato",0,"","1"]]};
   const confirmed={...pending,absences:[[date,"Assenza","Giustificato","","1"]],talks:[[date,"A","","","Individuale","Annullato",0,"","1"]]};
   await send(pending);
   await send(confirmed);
   assert.match(await page.innerText(".school-changes"),/Giustificato[\s\S]*Annullato/);
   await send({...pending,identity:"other",language:"en"});
   assert.equal(await page.locator(".school-changes").count(),0);
   await goto("pls");
   assert.match(await page.innerText(".school-views"),/Files/);
   await page.fill(".document-search","piano");
   assert.equal(await page.locator(".school-doc:visible").count(),1);
   await send({...base,fetchedAt:{grades:"28/12/2026 10:17"},stale:{absences:"28/12/2026 09:16"}});
   await goto("register");
   assert.match(await page.innerText("[data-widget=v] .tile-time"),/10:17/);
   await goto("sync");
   await click(".fetch-times summary");
   assert.match(await page.innerText(".fetch-times"),/10:17/);
   await click("details.stale summary");
   assert.ok(await page.isVisible('details.stale [href="cvplus://tile/absences"]'));
   await send({...base,homework:[
    [date,"Italiano","","Lettura","1",false],["2024-01-03","Arte","","Ritratto","2",true],
    [date,"Matematica","","Ripasso","3",true]
   ],materials:[[date,"Scheda","","",[[0,"Esercizi.pdf"]]]]});
   await goto("homework");
   assert.equal(await page.locator(".homework-rail section").count(),2);
   assert.equal(await page.locator(".task-state.done").count(),2);
   const tops=await page.locator(".work-picks > *").evaluateAll(nodes=>nodes.map(el=>el.offsetTop));
   assert.equal(tops.length,3);
   assert.equal(new Set(tops).size,1);
   await page.selectOption(".section-filter","1");
   assert.equal(await page.locator(".homework-rail section:visible").count(),1);
   await click(".toggle-search");
   await page.fill(".finder input","assente");
   assert.ok(await page.isVisible(".no-match"));
   await click(".toggle-search");
   assert.ok(await page.isVisible('a[href="#homework/0"]'));
   assert.equal(await page.locator(".homework-rail .row:visible").count(),1);
   for(const [key,total] of [["board",1],["materials",1],["account",2]]){
     await goto(key);
     assert.equal(await page.innerText(".file-browser"),"Allegati · "+total);
   }
   await send({...base,offline:true});
   await goto("register");
   assert.equal(await page.locator(".tile-refresh").count(),0);
   assert.deepEqual(errors,[]);
   console.log(width,"OK");
   await page.close();
  }
 }finally{await browser.close()}
})();
