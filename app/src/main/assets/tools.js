// Shared, local-only controls. Translations are confined to this component catalog.
const toolUI=(()=>{
  let language="it";
  if(location.pathname.endsWith("/index.html"))try{
    if(localStorage.getItem("cvp:toolsLang")==="en")language="en";
  }catch{}
  const messages={
    it:{add:"Aggiungi contenuto",note:"Promemoria",cancel:"Annulla",save:"Aggiungi",clear:"Rimuovi",date:"Data e ora",text:"Testo",only:"Solo nella sessione corrente",chat:"Conversazione di prova",reply:"Scrivi una risposta",send:"Invia nella demo",received:"Ricorda di portare il quaderno.",bold:"Grassetto",italic:"Corsivo",undo:"Annulla modifica",files:"Allegati",busy:"Caricamento…",empty:"Nessun file",close:"Chiudi",details:"Dettagli",valid:"Indirizzo valido",invalid:"Controlla l’indirizzo",preview:"Anteprima",local:"Nessun messaggio inviato alla scuola."},
    en:{add:"Add content",note:"Reminder",cancel:"Cancel",save:"Add",clear:"Remove",date:"Date and time",text:"Text",only:"Only in this session",chat:"Practice conversation",reply:"Write a reply",send:"Send in demo",received:"Remember to bring your notebook.",bold:"Bold",italic:"Italic",undo:"Undo edit",files:"Attachments",busy:"Loading…",empty:"No files",close:"Close",details:"Details",valid:"Valid address",invalid:"Check the address",preview:"Preview",local:"No message sent to the school."}
  };
  const ctx=()=>({lang:language,t:messages[language],motion:!matchMedia("(prefers-reduced-motion: reduce)").matches,
    dark:document.documentElement.dataset.appearance==="dark",compact:innerWidth<360});
  function sheet(title){
    const panel=document.createElement("dialog");
    panel.className="filters-sheet tool-sheet";
    panel.lang=language;
    panel.innerHTML='<div class="between"><h2></h2><button class="tool-close"></button></div>';
    panel.querySelector("h2").textContent=title;
    panel.querySelector("button").textContent=ctx().t.close;
    panel.querySelector("button").onclick=()=>panel.dismiss();
    panel.onclose=()=>panel.remove();
    document.body.append(panel);
    return panel;
  }
  // Yield between batches. Stop immediately when the user leaves this screen.
  function batch(container,items,append){
    let cursor=0;
    container.setAttribute("aria-busy","true");
    function paint(){
      if(!container.isConnected)return;
      const start=performance.now();
      let count=0;
      while(cursor<items.length && count++<30 && performance.now()-start<5)append(items[cursor++]);
      if(cursor<items.length)requestAnimationFrame(paint);
      else container.setAttribute("aria-busy","false");
    }
    requestAnimationFrame(paint);
  }
  function loading(active){
    document.querySelectorAll(".cv-loading").forEach(el=>el.remove());
    if(!active)return;
    const main=document.querySelector("main");
    const place=main.querySelector(".data-usage")||main;
    if(place===main && document.body.dataset.screen!=="today")return;
    const block=document.createElement("div");
    block.className="cv-loading "+(place===main?"daily-loading":"space-loading");
    block.setAttribute("role","status");
    block.setAttribute("aria-label",ctx().t.busy);
    block.innerHTML="<i></i><i></i><i></i>";
    if(place===main)place.prepend(block);
    else place.querySelector("summary").after(block);
  }
  function settings(main,demoMode){
    const label=document.createElement("label");
    label.className="card tool-language";
    label.innerHTML=(demoMode?"Lingua degli strumenti locali":"Lingua dei comandi")+'<select aria-label="Lingua degli strumenti locali"><option value="it">Italiano</option><option value="en">English</option></select>';
    const choice=label.lastElementChild;
    choice.value=language;
    choice.onchange=()=>{
      language=choice.value;
      if(!demoMode){
        if(/Android/i.test(navigator.userAgent))location.href="cvplus://language/"+language;
        lastView=null;liveRender();
      }
      if(demoMode)try{localStorage.setItem("cvp:toolsLang",language);}catch{}
    };
    main.append(label);
  }
  const reminders=[];
  let owner;
  function today(main,identity,day){
    if(identity!==owner){reminders.length=0;owner=identity;}
    main.querySelector(".local-tools")?.remove();
    const {lang,t}=ctx();
    const section=document.createElement("section");
    section.lang=lang;
    section.className="local-tools";
    for(const entry of reminders.filter(r=>r.when.slice(0,10)===day)){
      const card=document.createElement("article");
      card.className="card";
      card.innerHTML="<small></small><p></p><button></button>";
      card.querySelector("small").textContent=t.note+" · "+entry.when.slice(11);
      card.querySelector("p").textContent=entry.value;
      card.querySelector("button").textContent=t.clear;
      card.querySelector("button").onclick=()=>{reminders.splice(reminders.indexOf(entry),1);card.remove();};
      section.append(card);
    }
    const add=document.createElement("button");
    add.className="action outline add-content";
    add.textContent="＋ "+t.add;
    add.onclick=()=>{
      const panel=sheet(t.note);
      panel.insertAdjacentHTML("beforeend",'<small>'+t.only+'</small><label>'+t.date+'<input type="datetime-local" required></label>'+
        '<label>'+t.text+'<textarea maxlength="500" required></textarea></label><button class="action save-note">'+t.save+'</button>');
      const when=panel.querySelector("input"),input=panel.querySelector("textarea");
      when.value=day+"T16:00";
      when.min=day+"T00:00";when.max=day+"T23:59";
      panel.querySelector(".save-note").onclick=()=>{
        if(!when.reportValidity()||!input.reportValidity()||!input.value.trim())return;
        reminders.push({when:when.value,value:input.value.trim()});
        reminders.sort((a,b)=>a.when.localeCompare(b.when));
        panel.close();
        today(main,identity,day);
      };
      openPanel(panel);
    };
    section.append(add);
    main.append(section);
  }
  function chat(main){
    const {lang,t}=ctx();
    const box=document.createElement("details");
    box.lang=lang;
    box.className="card practice-chat";
    box.innerHTML='<summary>'+t.chat+'</summary><small>'+t.local+'</small><div role="log"><p class="incoming">'+t.received+'</p></div>'+
      '<textarea maxlength="800" aria-label="'+t.reply+'" placeholder="'+t.reply+'"></textarea>'+
      '<div role="toolbar"><button aria-pressed="false">'+t.bold+'</button><button aria-pressed="false">'+t.italic+'</button><button>'+t.undo+'</button></div>'+
      '<button class="action send-demo">'+t.send+'</button>';
    const [bold,italic,undo,send]=box.querySelectorAll("button");
    const input=box.querySelector("textarea");
    const active=b=>b.getAttribute("aria-pressed")==="true";
    for(const b of [bold,italic])b.onclick=()=>{
      b.setAttribute("aria-pressed",String(!active(b)));
      input.classList.toggle(b===bold?"strong":"emphasis",active(b));
      input.focus();
    };
    undo.onclick=()=>{for(const b of [bold,italic])if(active(b))b.click();};
    send.onclick=()=>{
      if(!input.value.trim())return input.focus();
      const p=document.createElement("p");
      p.className="outgoing "+input.className;
      p.textContent=input.value.trim();
      box.querySelector('[role=log]').append(p);
      input.value="";
      undo.click();
      p.scrollIntoView({block:"nearest"});
    };
    main.append(box);
  }
  function email(main){
    const {t}=ctx();
    const link=main.querySelector('[href="#accesso/inviata"]');
    if(!link)return;
    const wrapper=document.createElement("div");
    wrapper.className="email-tool";
    wrapper.innerHTML='<label>E-mail demo<input type="email" required autocomplete="off" value="andrea@example.invalid"></label>'+
      '<div role="toolbar"><button>@</button><button>.invalid</button><button>'+t.clear+'</button></div><output></output>';
    link.before(wrapper);
    const input=wrapper.querySelector("input");
    input.oninput=()=>{
      wrapper.querySelector("output").textContent=input.validity.valid?t.valid:t.invalid;
      link.setAttribute("aria-disabled",String(!input.validity.valid));
    };
    wrapper.querySelectorAll("button").forEach((btn,i)=>btn.onclick=()=>{
      input.value=i===2?"":input.value+btn.textContent;
      input.oninput();input.focus();
    });
    input.oninput();
    link.onclick=e=>{if(!input.reportValidity()){e.preventDefault();e.stopPropagation();}};
  }
  function files(main,data,page){
    const {t}=ctx();
    const items=[];
    for(const key of (page==="account"?["board","materials"]:[page]))for(const [id,r] of (data[key]||[]).entries()){
      if(Array.isArray(r[4]))r[4].forEach((f,i)=>items.push({name:f[1],key,id,i,title:r[1]}));
    }
    const button=document.createElement("button");
    button.className="action outline file-browser";
    button.textContent=t.files+" · "+items.length;
    button.onclick=()=>{
      const dialog=sheet(t.files);
      const list=document.createElement("div");
      if(!items.length)list.textContent=t.empty;
      dialog.append(list);
      openPanel(dialog);
      batch(list,items,item=>{
        const el=document.createElement(data.offline?"article":"a");
        el.className="card file-option";
        el.textContent=item.name;
        const sub=document.createElement("small");
        sub.textContent=item.title;
        el.append(sub);
        if(!data.offline)el.href="cvplus://file/"+item.key+"/"+item.id+"/"+item.i;
        list.append(el);
      });
    };
    main.append(button);
  }
  function demoTools(main,page,id){
    if(page==="impostazioni")settings(main,true);
    if(page==="oggi"||!page){
      const date=new Date(2024,9,Number(id)||30);
      if(!isNaN(date))today(main,"demo",date.toLocaleDateString("sv-SE"));
    }
    if(page==="avviso"||page==="circolare")chat(main);
    if(page==="accesso"&&id==="associa")email(main);
    if(page==="voto"){
      const mark=marks[id]||marks[0];
      main.insertAdjacentHTML("beforeend",'<article class="card skill-card"><small>Competenze · Demo</small><h3></h3>'+
        '<p>Applicare conoscenze e motivare le risposte</p><progress max="10"></progress><b></b></article>');
      const card=main.querySelector(".skill-card");
      card.querySelector("h3").textContent=mark[3];
      card.querySelector("progress").value=mark[1];
      card.querySelector("b").textContent=String(mark[1]).replace(".",",")+" / 10";
    }
    if(page==="assenze" && id==="libretto")
      main.insertAdjacentHTML("beforeend",'<article class="card denied"><b>Giustificazione rifiutata · Esempio</b><p>Motivazione incompleta. Contatta la segreteria prima di ripresentare la richiesta.</p></article>');
    if(page==="pagamento"){
      const link=main.querySelector('[href^="#pagonline/"]');
      if(link)link.onclick=e=>{
        e.preventDefault();e.stopPropagation();
        const modal=sheet("ScuolaPay · Demo");
        modal.insertAdjacentHTML("beforeend",'<p>Questa simulazione non trasferisce denaro. Per pagare usa il servizio ufficiale della scuola.</p><button class="action proceed">Continua nella demo</button>');
        modal.querySelector(".proceed").onclick=()=>{modal.close();navigate(link.hash);};
        openPanel(modal);
      };
    }
  }
  return {ctx,batch,loading,settings,today,files,demoTools,setLanguage:value=>{language=value==="en"?"en":"it";}};
})();
