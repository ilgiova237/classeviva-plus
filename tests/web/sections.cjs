// Exercise each shared list with distinct profile rows. No network or school account.
const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");
const path=require("node:path");
(async()=>{
  const browser=await chromium.launch({channel:"chrome"});
  try {
    const p=await browser.newPage({offline:true,reducedMotion:"reduce",viewport:{width:320,height:710}});
    const errors=[];
    p.on("pageerror",err=>errors.push(err.message));
    p.setDefaultTimeout(4000);
    await p.goto(pathToFileURL(path.resolve("app/src/main/assets/live.html")).href);
    const date=await p.evaluate(()=>new Date().toLocaleDateString("sv-SE"));
    const row=[date,"Italiano","Rossi","Attività prova"];
    const files=[["id","<img src=x>"]];
    const data={profile:"Prova",slot:1,identity:"test",averages:true,canOpenSecond:true,
      grades:[[...row,"7","green","Primo",7,100]],lessons:[row],homework:[[...row,"",true]],
      board:[[...row,files,"1",false,true,true]],materials:[[...row,files,"Rossi","Grammatica"]],
      absences:[[date,"Assenza","Da giustificare","Attività prova"],[date,"Ritardo","Giustificato","Attività prova"]],
      talks:[[...row,"Individuale"],["2100-01-01","Consiglio","","Avviso","Generale"]],payments:[[...row,"20 €","5 €",true]],reports:[row],messages:[row],teachers:[row],
      agenda:[],notes:[[date,"Annotazione","Rossi","Attività prova"],[date,"Nota disciplinare","Rossi","Attività prova"]]};
    await p.evaluate(s=>receive(s,"09:00","light",true),Buffer.from(JSON.stringify(data)).toString("base64"));
    await p.evaluate(()=>pending(true));
    await p.waitForSelector(".progress-info");
    assert.ok(await p.isVisible(".progress-info"));
    await p.evaluate(()=>pending(false));
    assert.ok(await p.isHidden(".progress-info"));
    await p.click('header a[href="#account"]');
    await p.click("button:has-text('Scegli profilo')");
    assert.ok(await p.isVisible('dialog [href="cvplus://second"]'));
    await p.click("dialog button");
    await p.waitForSelector("dialog",{state:"detached"});
    for(const [key,flag] of Object.entries({board:"Letto",absences:"Da giustificare",homework:"Svolto",
      lessons:"Italiano",materials:"Grammatica",payments:"Scaduto",grades:"Primo",notes:"Annotazione",
      disciplinary:"Nota disciplinare",reports:"Italiano",teachers:"Italiano",talks:"Italiano",messages:"Italiano"})){
      await p.evaluate(key=>{stack=["menu",key];liveRender()},key);
      if(key==="talks"){
        await p.click('.talk-months [data-period="2100-01"]');
        assert.equal(await p.locator("main .row:visible").count(),1);
        assert.match(await p.innerText("main .row:visible"),/Generale/);
        await p.click('.talk-months [data-period=""]');
      }
      if(await p.isVisible(".toggle-search"))await p.click(".toggle-search");
      await p.click(".refine summary");
      await p.check('.refine input[value="'+flag+'"]');
      assert.equal(await p.locator("main .row:not([hidden])").count(),1,key);
      if(key==="absences"){
        await p.check('.refine input[value="Giustificato"]');
        assert.equal(await p.locator("main .row:visible").count(),2);
        await p.check('.refine input[value="Ritardo"]');
        assert.equal(await p.locator("main .row:visible").count(),1);
      }
      await p.locator(".refine input[type=date]").last().fill("2000-01-01");
      assert.ok(await p.isVisible(".no-match"),key);
      await p.click(".refine button");
      assert.equal(await p.evaluate(()=>document.body.scrollWidth),320,key);
      if(key==="materials")await p.click(".material-folder summary");
      await p.locator("main .row").first().click();
      assert.match(await p.innerText(".detail-sheet"),/Attività prova|20 €/);
      if(key==="board"||key==="materials"){
        await p.click(".file-summary summary");
        assert.match(await p.innerText(".file-summary"),/<img src=x>/);
        assert.equal(await p.locator(".file-summary img").count(),0);
      }
      if(key==="talks")assert.match(await p.innerText(".detail-sheet"),/Avviso del docente/);
      if(key==="grades")assert.equal(await p.getAttribute(".detail-sheet progress","value"),"7");
      if(key==="homework")assert.equal(await p.innerText(".record-chip"),"Svolto");
      if(key==="payments")assert.match(await p.innerText(".detail-sheet"),/Versato · 5 €/);
      await p.locator(".detail-sheet button").first().click();
      await p.waitForSelector(".detail-sheet",{state:"detached"});
      console.log(key,"OK");
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})();
