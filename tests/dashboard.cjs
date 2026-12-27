const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({offline:true,reducedMotion:"reduce",viewport:{width:360,height:800}});
  const errors=[];
  p.setDefaultTimeout(4000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(path.resolve('app/src/main/assets/live.html')).href);
  const date=await p.evaluate(()=>new Date().toLocaleDateString('sv-SE'));
  const row=[date,'Italiano','Docente','Descrizione'];
  const sample={profile:'Demo',slot:1,identity:'simulata',averages:true,
   grades:[[...row,'8','green','Primo',8,100]],absences:[],agenda:[row],homework:[row],
   board:[row],lessons:[row],talks:[row],notes:[row],reports:[row]};
  async function send(data){
   await p.evaluate(s=>receive(s,'09:37','dark',true),Buffer.from(JSON.stringify(data)).toString('base64'));
  }
  await send(sample);
  await p.click('nav [href="#register"]');
  await p.click('.edit-register');
  await p.click(".layout-guide summary");
  assert.match(await p.innerText(".layout-guide"),/Ripristina/);
  await p.click(".layout-guide summary");
  const box=await p.locator('.drag-handle').first().boundingBox();
  const dest=await p.locator('[data-id="a"]').boundingBox();
  await p.mouse.move(box.x+10,box.y+16);
  await p.mouse.down();
  await p.mouse.move(dest.x+16,dest.y+18,{steps:10});
  await p.mouse.up();
  assert.equal(await p.getAttribute('[data-save]','href'),'cvplus://layout/vamsel');
  await p.click('[data-dismiss]');
  assert.equal(await p.locator('[data-widget]').first().getAttribute('data-widget'),'m');
  await p.click('.edit-register');
  await p.click('.quick-options summary');
  await p.check('.quick-options input[value="a"]');
  assert.match(await p.getAttribute('[data-save]','href'),/012345a$/);
  for(const key of 'hbtnrg')await p.click('[data-id="'+key+'"][data-op="add"]');
  await p.click('[data-save]');
  assert.equal(await p.locator('[data-widget]').count(),12);
  assert.ok(await p.isVisible('.register-shortcuts [href="#notes"]'));
  await send({...sample,grades:Array(7).fill(sample.grades[0])});
  await p.click('.more-grades summary');
  await p.waitForSelector('.more-grades .summary');
  assert.equal(await p.locator('.more-grades .summary').count(),3);
  assert.equal(await p.locator('[data-widget]').count(),12);
  await p.click('[data-widget="g"] a[href="#subject/0"]');
  assert.match(await p.innerText('main h2'),/Italiano/);
  await send({...sample,identity:'altro',layoutOrder:'vva'});
  await p.click('nav [href="#register"]');
  assert.equal(await p.locator('[data-widget]').count(),6);
  assert.equal(await p.locator('.register-shortcuts [href="#notes"]').count(),0);
  await send({...sample,layoutOrder:'he'});
  await p.click('nav [href="#register"]');
  assert.equal(await p.locator('[data-widget]').count(),2);
  await p.click('.edit-register');
  await p.click('[data-id="h"] [data-op="down"]');
  await p.evaluate(()=>document.querySelector('[data-save]').addEventListener('click',e=>e.preventDefault(),{once:true}));
  await p.click('[data-save]');
  assert.equal(await p.locator('.edit-dashboard[open]').count(),1);
  await p.evaluate(()=>applyLayoutOrder('eh'));
  assert.equal(await p.locator('.edit-dashboard[open]').count(),0);
  assert.equal(await p.locator('[data-widget]').first().getAttribute('data-widget'),'e');
  assert.equal(await p.evaluate(()=>localStorage.length),0);
  assert.deepEqual(errors,[]);
  console.log('Dashboard OK · trascinamento, annullamento, 12 riquadri, profili e ordine salvato');
 }finally{await browser.close()}
})();
