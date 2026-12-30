package it.classevivaplus.demo;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Typeface;

import android.net.Uri;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import org.json.*;

public class RegistroActivity extends Activity {
    private static final String HOST = "web.spaggiari.eu";
    private static final String LOGIN = "https://" + HOST + "/home/app/default/login.php";
    private static final int RED = 0xffd00000;
    private int INK = 0xff171717, MUTED = 0xff686868;
    private int background = 0xfff0f0f0;
    private static final int FULL = -1, AUTO = -2;
    private static final String DASHBOARD = "file:///android_asset/live.html";
    private WebView dashboard;
    private static final int IDENTITY=702;
    private boolean identityLogin;
    private boolean ready, remember, resuming, keepSession;
    private android.content.SharedPreferences prefs;

    private OfflineRegister cache;
    private boolean offline;
    private String month="";
    private long refreshed;
    private void forgetCopy() {
        RegisterJob.disable(this);
        cache.clear();
        prefs.edit().remove("copy").apply();
    }
    private void saveCopy() {
        RegisterJob.revision++;
        if (!cache.save(data)) {
            forgetCopy();
            Toast.makeText(this,"Copia offline non disponibile",Toast.LENGTH_LONG).show();
        }
    }
    private void disconnected() {
        resuming=false;
        if (keepSession && prefs.getBoolean("copy",false) && data==null) {
            data=cache.read();
            if(data!=null) {
                updated=data.optString("saved");
                offline=true;
                loading.setVisibility(View.GONE);
                showData();
                return;
            }
        }
        failure("network");
    }
    private void refresh(String requested) {
        month=requested;
        if(offline) {
            resuming=true;
            sync.setEnabled(false);
            dashboard.evaluateJavascript("pending(true)",null);
            portal.loadUrl("https://"+HOST+"/");
        } else load();
    }
    private void signOut() {
        keepSession=false;
        forgetCopy();
        remember=false;
        resuming=false;
        generation++;
        prefs.edit().remove("resume").apply();
        finish();
    }
    private LinearLayout root, content;
    private WebView portal;
    private TextView status;
    private Button sync;
    private JSONObject data;
    private int generation;
    private String updated;
    private Typeface regular, heavy;
    private ProgressBar loading;
    private DashboardLoading placeholder;
    private void stopPlaceholder(){
        if(placeholder==null)return;
        content.removeView(placeholder);
        placeholder=null;
        portal.setVisibility(View.VISIBLE);
        sync.setVisibility(View.VISIBLE);
    }

    private int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }
    private LinearLayout layout(int direction) {
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(direction);
        return l;
    }
    private TextView text(String value, int size, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(value);
        t.setTextSize(size);
        t.setTextColor(color);
        t.setTypeface(bold ? heavy : regular);
        t.setPadding(dp(16),dp(6),dp(16),dp(6));
        return t;
    }
    private Button button(String value, View.OnClickListener action) {
        Button b = new Button(this);
        b.setText(value);
        b.setTypeface(heavy);
        b.setAllCaps(false);
        b.setTextSize(15);
        b.setTextColor(Color.WHITE);
        b.setBackgroundColor(RED);
        b.setOnClickListener(action);
        return b;
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        cache=new OfflineRegister(this);
        prefs=getSharedPreferences(Profiles.storage("portal"),MODE_PRIVATE);
        keepSession=prefs.getBoolean("resume",false);
        remember=keepSession;
        regular = Typeface.createFromAsset(getAssets(), "fonts/Gilroy-Regular.otf");
        heavy = Typeface.createFromAsset(getAssets(), "fonts/Gilroy-Bold.otf");
        if (getIntent().getBooleanExtra("dark", false)) {
            INK = 0xfffafafa;
            MUTED = 0xffd1d1d1;
            background = 0xff101010;
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        getWindow().setStatusBarColor(RED);
        root = layout(LinearLayout.VERTICAL);
        root.setBackgroundColor(background);
        root.setOnApplyWindowInsetsListener((v,i) -> {
            v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),
                i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
            return i;
        });
        LinearLayout bar = layout(LinearLayout.HORIZONTAL);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setBackgroundColor(RED);
        bar.addView(text(Profiles.second?"Profilo 2":"Il mio registro",19,Color.WHITE,true),new LinearLayout.LayoutParams(0,AUTO,1));
        bar.addView(button("Esci",v -> signOut()));
        root.addView(bar);
        status = text("ClasseViva+  /  Beta indipendente",14,MUTED,false);
        root.addView(status);
        loading = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        loading.setIndeterminate(true);
        loading.setIndeterminateTintList(android.content.res.ColorStateList.valueOf(RED));
        loading.setVisibility(View.GONE);
        root.addView(loading, FULL, dp(5));
        content = layout(LinearLayout.VERTICAL);
        root.addView(content,new LinearLayout.LayoutParams(FULL,0,1));
        setContentView(root);
        if (keepSession) {
            resuming=true;
            openPortal();
            return;
        }
        identityLogin=!Profiles.second && getIntent().getBooleanExtra("identity",false);
        ScrollView scroll = new ScrollView(this);
        LinearLayout intro = layout(LinearLayout.VERTICAL);
        intro.setPadding(dp(6),dp(20),dp(6),dp(16));
        intro.addView(text("Consulta i tuoi dati",25,INK,true));
        intro.addView(text("Voti, assenze, agenda, compiti, lezioni e comunicazioni.",17,INK,false));
        intro.addView(text(identityLogin?"1   Seleziona SPID o CIE sul sito ufficiale. Controlla il dominio del gestore prima di accedere.":"1   Accedi su web.spaggiari.eu e scegli il tuo profilo.",16,INK,true));
        intro.addView(text(identityLogin?"2   Torna su web.spaggiari.eu, scegli lo studente e tocca «Apri il mio registro».":"2   Tocca «Leggi dati» dopo l’accesso.",16,INK,true));
        intro.addView(text("Le azioni nel portale sono reali. La beta legge i dati tramite API web non ufficialmente documentate.",15,MUTED,false));
        CheckBox stay=new CheckBox(this);
        stay.setText("Mantieni l’accesso su questo telefono");
        stay.setTextColor(INK);
        stay.setTypeface(heavy);
        stay.setButtonTintList(android.content.res.ColorStateList.valueOf(INK));
        intro.addView(stay);
        intro.addView(text("Solo su dispositivi personali. Chiudi conserva la sessione finché valida. Menu → Esci la rimuove dal telefono.",14,MUTED,false));
        if(identityLogin)intro.addView(button("Continua con SPID o CIE", v -> {
            remember=stay.isChecked();
            identityLogin=true;
            v.setEnabled(false);
            CookieManager.getInstance().removeAllCookies(ignored->{
                if(isFinishing()||isDestroyed())return;
                v.setEnabled(true);
                startActivityForResult(new android.content.Intent(this,IdentityActivity.class),IDENTITY);
            });
        }));
        if(!identityLogin)intro.addView(button("Apri web.spaggiari.eu", v -> {
            identityLogin=false;
            remember=stay.isChecked();
            openPortal();
        }));
        intro.addView(button("Aiuto per l’accesso",v->loginHelp()));
        if(!Profiles.second)intro.addView(button("SPID o CIE · Accesso ufficiale",v->DigitalAccess.choose(this)));
        if(canOpenSecond()) {
            Button other=button("Apri profilo 2",v->openSecond());
            other.setBackgroundColor(background);
            other.setTextColor(INK);
            intro.addView(other);
        }
        scroll.addView(intro);
        content.addView(scroll);
    }
    private void loginHelp(){
        String[][] help={
            {"Primo accesso","Usa le istruzioni della scuola. Se consente solo SPID o CIE, scegli quel metodo nella schermata iniziale."},
            {"Verifica della password","Completa la verifica sul portale della scuola. Non inserire qui le credenziali."},
            {"Password dimenticata","Nella pagina ufficiale seleziona il recupero password. Per SPID usa il recupero del gestore."},
            {"Riprendere il recupero sul web","Apri il link ricevuto sullo stesso dispositivo. Se è scaduto, richiedine uno nuovo dalla pagina ufficiale."},
            {"Associare una e-mail","Nell’Account del portale controlla il profilo e aggiungi il recapito. Conferma dal messaggio ricevuto."},
            {"Scegliere una e-mail","Seleziona sul portale un indirizzo che riconosci e puoi ancora consultare."},
            {"E-mail inviata","Controlla anche lo spam. Se hai richiesto più messaggi usa il più recente."},
            {"Nessuna e-mail disponibile","Chiedi alla segreteria di verificare l’indirizzo associato al profilo scolastico."},
            {"Scegliere un telefono","Seleziona sul portale il numero che usi ancora e verifica le cifre mostrate."},
            {"Telefono non disponibile","Per la scuola contatta la segreteria. Per un numero SPID non più attivo contatta il gestore."},
            {"Codice OTP","Inserisci il codice solo nella pagina ufficiale che lo ha richiesto. Se è scaduto, richiedine uno nuovo."},
            {"Cambiare la password","Apri le impostazioni del profilo sul portale, cambia la password e accedi di nuovo."},
            {"Password non accettata","Controlla il profilo, la tastiera e i requisiti mostrati dal portale. Non condividere la password."},
            {"Problemi con SPID o CIE","Se il gestore non supporta la beta, usa il browser. La sessione esterna rimarrà separata."}
        };
        String[] titles=new String[help.length];
        for(int i=0;i<help.length;i++)titles[i]=help[i][0];
        new android.app.AlertDialog.Builder(this).setTitle("Aiuto per l’accesso")
            .setItems(titles,(dialog,i)->new android.app.AlertDialog.Builder(this).setTitle(titles[i])
                .setMessage(help[i][1]).setNegativeButton("Indietro",(d,w)->loginHelp())
                .setPositiveButton("Accesso ufficiale",(d,w)->DigitalAccess.choose(this)).show())
            .setNegativeButton("Chiudi",null).show();
    }
    private boolean canOpenSecond(){
        return android.os.Build.VERSION.SDK_INT>=28 && !Profiles.second;
    }
    private void openSecond(){
        if(canOpenSecond())startActivity(new android.content.Intent(this,Profiles.SecondActivity.class)
            .putExtra("dark",getIntent().getBooleanExtra("dark",false)));
    }
    static boolean allowed(Uri url) {
        return "https".equals(url.getScheme()) && HOST.equals(url.getHost())
            && url.getUserInfo()==null && (url.getPort()==-1 || url.getPort()==443);
    }
    private void openPortal() {
        content.removeAllViews();
        portal = new WebView(this);
        portal.setSaveEnabled(false);
        portal.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        WebSettings settings = portal.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(portal,false);
        portal.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                if (allowed(r.getUrl())) return false;
                if (r.isForMainFrame()) status.setText("Accesso esterno non supportato. Usa l’accesso diretto.");
                return true;
            }
            @Override public void onPageStarted(WebView w,String url,android.graphics.Bitmap icon) {
                generation++;
                loading.setVisibility(View.GONE);
                sync.setEnabled(false);
                if (!allowed(Uri.parse(url))) {
                    w.stopLoading();
                    status.setText("Indirizzo non supportato.");
                }
            }
            @Override public void onPageFinished(WebView w,String url) {
                if (!allowed(Uri.parse(url)) || !url.equals(w.getUrl()) || isFinishing()) return;
                if (resuming) {
                    resuming=false;
                    load();
                } else if (data==null || services) sync.setEnabled(true);
            }
            @Override public void onReceivedError(WebView w,WebResourceRequest r,WebResourceError e) {
                if (r.isForMainFrame()) {
                    if (resuming && (e.getErrorCode()==ERROR_HOST_LOOKUP || e.getErrorCode()==ERROR_CONNECT ||
                            e.getErrorCode()==ERROR_TIMEOUT || e.getErrorCode()==ERROR_IO)) {
                        disconnected();
                    } else {
                        resuming=false;
                        failure("network");
                    }
                }
            }
        });
        status.setText("https://web.spaggiari.eu");
        content.addView(portal,new LinearLayout.LayoutParams(FULL,0,1));
        sync = button("Leggi dati",v -> load());
        sync.setEnabled(false);
        content.addView(sync,FULL,AUTO);
        if (resuming) {
            portal.setVisibility(View.GONE);
            sync.setVisibility(View.GONE);
            placeholder=new DashboardLoading(this,getIntent().getBooleanExtra("dark",false));
            content.addView(placeholder,new LinearLayout.LayoutParams(FULL,0,1));
            root.postDelayed(()->{
                if(placeholder!=null && !isFinishing() && !isDestroyed())stopPlaceholder();
            },20000);
            status.setText("Verifica della sessione su web.spaggiari.eu…");
            portal.loadUrl("https://"+HOST+"/");
            return;
        }
        CookieManager.getInstance().removeAllCookies(done -> {
            if (portal != null && !isFinishing()) portal.loadUrl(LOGIN);
        });
    }
    static String script(android.content.Context ctx,String month) throws IOException {
        StringBuilder script = new StringBuilder();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(ctx.getAssets().open("js/registro.js"),"UTF-8"))) {
            String line;
            while ((line=r.readLine())!=null) script.append(line).append('\n');
        }
        return script.toString().replace("__MONTH__",month);
    }
    private void load(){ load(""); }
    private void load(String section) {
        if (portal.getUrl()==null || !allowed(Uri.parse(portal.getUrl()))) {
            failure("login");
            return;
        }
        String source;
        try {source=script(this,section.isEmpty()?month:data.optString("month")).replace("__SECTION__",section);} catch(IOException ex){failure("format");return;}
        int id = ++generation;
        sync.setEnabled(false);
        loading.setVisibility(View.VISIBLE);
        if(ready) dashboard.evaluateJavascript("pending(true)",null);
        status.setText("Lettura da web.spaggiari.eu…");
        portal.evaluateJavascript(source, ok -> {
            if (id!=generation) return;
            if ("true".equals(ok)) poll(id,100,section);
            else failure("login");
        });
    }
    private void poll(int id,int remaining,String section) {
        root.postDelayed(() -> {
            if (generation!=id || isFinishing()) return;
            portal.evaluateJavascript("(()=>{const r=window.__cvPlusRead;if(!r||!r.value)return null;delete window.__cvPlusRead;return r.value})()", value -> {
                if (generation!=id || isFinishing()) return;
                if (value==null || "null".equals(value)) {
                    if (remaining>0) poll(id,remaining-1,section);
                    else disconnected();
                    return;
                }
                try {
                    JSONObject response = new JSONObject(value);
                    if ("network".equals(response.optString("error"))) { disconnected(); return; }
                    if (response.has("error")) { failure(response.optString("error")); return; }
                    loading.setVisibility(View.GONE);
                    if(!section.isEmpty()){
                        if(!response.getString("identity").equals(data.getString("identity"))){
                            failure("login");return;
                        }
                        if(response.getJSONArray("interrupted").length()>0){failure("network");return;}
                        if("range".equals(section)){
                            JSONArray rows=response.getJSONArray("agenda");
                            String payload=android.util.Base64.encodeToString(rows.toString().getBytes(
                                java.nio.charset.StandardCharsets.UTF_8),android.util.Base64.NO_WRAP);
                            sync.setEnabled(true);
                            dashboard.evaluateJavascript("pending(false);showAgendaRange('"+payload+"')",null);
                            return;
                        }
                        if(response.optJSONArray(section)==null){failure("unavailable");return;}
                        JSONObject times=data.optJSONObject("fetchedAt");
                        if(times==null){times=new JSONObject();data.put("fetchedAt",times);}
                        times.put(section,response.getJSONObject("fetchedAt").getString(section));
                        data.put(section,response.getJSONArray(section));
                        if("grades".equals(section))data.put("averages",response.optBoolean("averages"));
                        JSONObject stale=data.optJSONObject("stale");
                        if(stale!=null)stale.remove(section);
                        for(String key:new String[]{"partial","interrupted"}){
                            JSONArray list=data.optJSONArray(key);
                            if(list==null)continue;
                            for(int i=list.length()-1;i>=0;i--)
                                if(section.equals(list.optString(i)) || ("talks".equals(section)&&
                                    ("personalTalks".equals(list.optString(i))||"generalTalks".equals(list.optString(i))))) list.remove(i);
                            JSONArray current=response.getJSONArray(key);
                            for(int i=0;i<current.length();i++)if(section.equals(current.optString(i)))list.put(section);
                        }
                        if(prefs.getBoolean("copy",false))saveCopy();
                        dashboard.performHapticFeedback(android.view.HapticFeedbackConstants.VIRTUAL_KEY);
                        deliver();
                        return;
                    }
                    if(data!=null)Toast.makeText(this,
                        response.getJSONArray("interrupted").length()>0||response.getJSONArray("partial").length()>0?
                        "Aggiornamento parziale":"Registro aggiornato", Toast.LENGTH_SHORT).show();
                    if(identityLogin) getSharedPreferences("digitalAccess",MODE_PRIVATE).edit().remove("destination").apply();
                    if (remember && !keepSession) {
                        CookieManager.getInstance().flush();
                        keepSession=true;
                        prefs.edit().putBoolean("resume",true).apply();
                    }
                    boolean savedCopy=keepSession&&prefs.getBoolean("copy",false);
                    JSONObject previous=data!=null?data:(savedCopy?cache.read():null);
                    OfflineRegister.recover(previous,response);
                    if(savedCopy&&(previous==null||!previous.optString("identity").equals(response.getString("identity"))))forgetCopy();
                    data = response;
                    offline=false;
                    refreshed=android.os.SystemClock.elapsedRealtime();
                    updated = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));
                    data.put("saved",updated);
                    if(prefs.getBoolean("copy",false)) saveCopy();
                    showData();
                } catch (JSONException ex) { failure("format"); }
            });
        },200);
    }
    private void failure(String reason) {
        stopPlaceholder();
        loading.setVisibility(View.GONE);
        sync.setEnabled(true);
        String msg;
        switch (reason) {
            case "login": msg="Completa l’accesso su web.spaggiari.eu e riprova."; break;
            case "denied": msg="Accesso negato per questo profilo. Verifica l’account o rivolgiti alla scuola."; break;
            case "network": msg="Connessione interrotta o scaduta. Riprova."; break;
            default: msg="Dati non disponibili per questo profilo o API non compatibile.";
        }
        if (data!=null) msg+=" Ultima lettura alle "+updated+".";
        boolean rejected = "login".equals(reason) || "denied".equals(reason);
        if (ready && rejected) {
            Toast.makeText(this,"denied".equals(reason) ? "Accesso negato per questo profilo." :
                "Sessione scaduta. Accedi di nuovo.",Toast.LENGTH_LONG).show();
            signOut();
            return;
        }
        if (ready) {
            dashboard.evaluateJavascript("pending(false)",null);
            Toast.makeText(this,msg,Toast.LENGTH_LONG).show();
        }
        if (rejected) forgetCopy();
        if(identityLogin && !ready && rejected){
            Toast.makeText(this,"Accesso non concluso. Completa la scelta del profilo su ClasseViva.",Toast.LENGTH_LONG).show();
            signOut();
            return;
        }
        if (!ready && keepSession && rejected) {
            keepSession=false;
            prefs.edit().remove("resume").apply();
            if (!LOGIN.equals(portal.getUrl())) portal.loadUrl(LOGIN);
        }
        status.setText(msg);
    }
    @Override public void onRequestPermissionsResult(int code,String[] names,int[] results){
        super.onRequestPermissionsResult(code,names,results);
        if(code==70 && ready)deliver();
    }
    private byte[] pendingFile;
    private android.widget.ProgressBar fileMeter;
    private String pendingType;
    private void stopTransfer(){
        portal.evaluateJavascript("window.__cvAbort?.abort();window.__cvFileId=null;window.__cvFile=null",null);
    }
    private void download(java.util.List<String> args) {
        try {
            JSONArray file=data.getJSONArray(args.get(0)).getJSONArray(Integer.parseInt(args.get(1)))
                .getJSONArray(4).getJSONArray(Integer.parseInt(args.get(2)));
            String path=file.getString(0);
            if(!path.matches("students/[0-9]+/(noticeboard/attach/[A-Z_0-9]+/[0-9]+/[0-9]+|didactics/item/[0-9]+)"))return;
            String name=file.getString(1).replaceAll("[^a-zA-Z0-9 _.-]","_");
            if(name.length()>160)name=name.substring(name.length()-160);
            final String title=name;
            new android.app.AlertDialog.Builder(this).setTitle("Scarica allegato")
                .setMessage(title+"\nScegli una destinazione sul dispositivo. Dimensione massima 8 MB.")
                .setNegativeButton("Annulla",null)
                .setPositiveButton("Scarica",(dialog,which)->startFile(path,title)).show();
        }catch(JSONException|NumberFormatException e){fileError();}
    }
    private android.app.AlertDialog progressFile;
    private void startFile(String path,String title){
            if(isFinishing()||offline||!sync.isEnabled())return;
            int id=++generation;
            sync.setEnabled(false);
            fileMeter=new android.widget.ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);
            fileMeter.setIndeterminate(true);
            progressFile=new android.app.AlertDialog.Builder(this).setTitle("Download in corso…")
                .setMessage(title).setView(fileMeter)
                .setCancelable(false).setNegativeButton("Annulla",(d,i)->{
                    generation++;
                    stopTransfer();
                    sync.setEnabled(true);
                    progressFile=null;
                }).show();
            String js="(()=>{if(location.origin!=='https://web.spaggiari.eu')return false;"
                +"const ticket=window.__cvFileId="+id+";window.__cvFile=null;const ctrl=window.__cvAbort=new AbortController();fetch('/rest/w1/"+path+"',{signal:ctrl.signal,mode:'same-origin',redirect:'error',cache:'no-store'})"
                +".then(async r=>{if(!r.ok||/html|json/i.test(r.headers.get('content-type'))||+r.headers.get('content-length')>8388608)throw 0;"
                +"const reader=r.body.getReader(),total=+r.headers.get('content-length'),parts=[];let size=0;"
                +"while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;"
                +"if(size>8388608||window.__cvFileId!==ticket){ctrl.abort();throw 0}parts.push(value);"
                +"window.__cvFile=total>0?Math.min(99,Math.floor(size*100/total)):-size}"
                +"if(!size)throw 0;const b=new Blob(parts);const f=new FileReader();"
                +"f.onload=()=>{if(window.__cvFileId===ticket)window.__cvFile=f.result.split(',')[1]};f.readAsDataURL(b)})"
                +".catch(()=>{if(window.__cvFileId===ticket)window.__cvFile=false});return true})()";
            portal.evaluateJavascript(js,v->pollFile(id,title,120));
    }
    private void endProgress(){
        if(progressFile!=null){progressFile.dismiss();progressFile=null;}
    }
    private void fileError(){
        endProgress();
        sync.setEnabled(true);
        Toast.makeText(this,"File non disponibile o superiore a 8 MB",Toast.LENGTH_LONG).show();
    }
    private void pollFile(int id,String name,int left){
        root.postDelayed(()->{
            if(id!=generation || isFinishing())return;
            portal.evaluateJavascript("(()=>{const v=window.__cvFile;if(typeof v==='string')delete window.__cvFile;return v})()",v->{
                if(id!=generation || isFinishing())return;
                if(v!=null && ("null".equals(v)||v.matches("-?[0-9]{1,8}"))){
                    if(left<=0){stopTransfer();fileError();return;}
                    if(!"null".equals(v)){
                        int progress=Integer.parseInt(v);
                        fileMeter.setIndeterminate(progress<0);
                        if(progress>=0)fileMeter.setProgress(progress);
                        progressFile.setMessage(name+" · "+(progress<0?(-progress/1024)+" KB":progress+"%"));
                    }
                    pollFile(id,name,left-1);return;
                }
                try{
                    if(v==null || !v.startsWith("\"") || v.length()>11200000){fileError();return;}
                    String b64=new JSONTokener(v).nextValue().toString();
                    pendingFile=android.util.Base64.decode(b64,android.util.Base64.DEFAULT);
                    String type=java.net.URLConnection.guessContentTypeFromName(name);
                    pendingType=type!=null && type.matches("application/pdf|image/(jpeg|png|webp)|text/plain")?type:"application/octet-stream";
                    endProgress();
                    startActivityForResult(new android.content.Intent(android.content.Intent.ACTION_CREATE_DOCUMENT)
                        .addCategory(android.content.Intent.CATEGORY_OPENABLE).setType(pendingType)
                        .putExtra(android.content.Intent.EXTRA_TITLE,name),71);
                }catch(Exception e){pendingFile=null;fileError();}
            });
        },250);
    }
    @Override protected void onActivityResult(int request,int result,android.content.Intent intent){
        super.onActivityResult(request,result,intent);
        if(request==IDENTITY){
            if(result==RESULT_OK){
                resuming=true;
                openPortal();
            }else{
                CookieManager.getInstance().removeAllCookies(null);
                status.setText("Accesso annullato. Puoi riprovare.");
            }
            return;
        }
        if (request == LocalTools.PHOTO || request == LocalTools.PICK) {
            if (result == RESULT_OK && intent != null) LocalTools.read(this, request, intent);
            return;
        }
        if(request!=71)return;
        byte[] file=pendingFile;
        pendingFile=null;
        sync.setEnabled(true);
        if(result!=RESULT_OK || intent==null || file==null || intent.getData()==null ||
            !"content".equals(intent.getData().getScheme()))return;
        Uri destination=intent.getData();
        new Thread(()->{
            try(OutputStream out=getContentResolver().openOutputStream(destination,"wt")){
                if(out==null)throw new IOException();
                out.write(file);
            }catch(Exception e){
                runOnUiThread(()->Toast.makeText(this,"Salvataggio non riuscito",Toast.LENGTH_LONG).show());
                return;
            }
            runOnUiThread(()->{
                if(isDestroyed()||isFinishing())return;
                root.performHapticFeedback(android.view.HapticFeedbackConstants.VIRTUAL_KEY);
                new android.app.AlertDialog.Builder(this).setTitle("File salvato")
                    .setMessage("Apri il documento con un’app del telefono solo se conosci la provenienza del file.")
                    .setNegativeButton("Chiudi",null)
                    .setPositiveButton("Apri",(d,i)->{
                        try{
                            String type=getContentResolver().getType(destination);
                            android.content.Intent open=new android.content.Intent(android.content.Intent.ACTION_VIEW)
                                .setDataAndType(destination,type==null?"application/octet-stream":type)
                                .addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            android.content.Intent chooser=android.content.Intent.createChooser(open,"Apri allegato");
                            chooser.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            chooser.setClipData(android.content.ClipData.newRawUri("Allegato",destination));
                            startActivity(chooser);
                        }catch(RuntimeException error){Toast.makeText(this,"Impossibile aprire il file",Toast.LENGTH_LONG).show();}
                    }).show();
            });
        }).start();
    }
    private boolean services;
    private void openServices(){
        services=true;
        dashboard.setVisibility(View.GONE);
        root.getChildAt(0).setVisibility(View.VISIBLE);
        status.setVisibility(View.VISIBLE);
        status.setText("web.spaggiari.eu · Le operazioni sul portale sono reali.");
        portal.setVisibility(View.VISIBLE);
        sync.setVisibility(View.VISIBLE);
        sync.setText("Torna al registro e aggiorna");
        sync.setEnabled(false);
        portal.loadUrl("https://"+HOST+"/");
    }
    private void showData() {
        stopPlaceholder();
        if(services){
            services=false;
            dashboard.setVisibility(View.VISIBLE);
            root.getChildAt(0).setVisibility(View.GONE);
            status.setVisibility(View.GONE);
            portal.setVisibility(View.GONE);
            sync.setVisibility(View.GONE);
        }
        if (dashboard != null) {
            if (ready) deliver();
            return;
        }
        portal.setVisibility(View.GONE);
        sync.setVisibility(View.GONE);
        root.getChildAt(0).setVisibility(View.GONE);
        status.setVisibility(View.GONE);
        dashboard = new WebView(this);
        dashboard.setSaveEnabled(false);
        dashboard.setBackgroundColor(background);
        WebSettings settings = dashboard.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setJavaScriptEnabled(true);
        dashboard.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r) {
                if(r.isForMainFrame() && r.hasGesture()){
                    String action=r.getUrl().toString();
                    if(DASHBOARD.equals(w.getUrl()) && action.matches("cvplus://language/(it|en)")){
                        prefs.edit().putString("language",r.getUrl().getLastPathSegment()).apply();
                        return true;
                    }
                    if (DASHBOARD.equals(w.getUrl()) && action.matches("cvplus://layout/[mvaselhbtnrg]{1,12}(/[0-9ab]{1,12})?")) {
                        java.util.List<String> parts=r.getUrl().getPathSegments();
                        String order=parts.get(0);
                        String links=parts.size()==2 ? parts.get(1) : "012345";
                        if (order.chars().distinct().count()==order.length() &&
                                links.chars().distinct().count()==links.length()) {
                            prefs.edit().putString("layoutOrder",order).putString("quickLinks",links).apply();
                            w.evaluateJavascript("applyLayoutOrder("+JSONObject.quote(order)+","+JSONObject.quote(links)+")",null);
                        }
                        return true;
                    }
                    if (DASHBOARD.equals(w.getUrl()) && ("cvplus://updates".equals(action) || "cvplus://scan".equals(action) || "cvplus://photo".equals(action) || "cvplus://pick".equals(action)))
                        return LocalTools.open(RegistroActivity.this, action);
                    if (DASHBOARD.equals(w.getUrl()) && "cvplus://notification-settings".equals(action)) {
                        android.content.Intent intent=new android.content.Intent(
                                android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                                .putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,getPackageName());
                        try { startActivity(intent); }
                        catch(android.content.ActivityNotFoundException unavailable) {
                            android.widget.Toast.makeText(RegistroActivity.this,
                                    "Apri Notifiche nelle impostazioni Android",android.widget.Toast.LENGTH_LONG).show();
                        }
                        return true;
                    }
                    if(!Profiles.second && "cvplus://digital".equals(action))DigitalAccess.choose(RegistroActivity.this);
                    if("cvplus://exit".equals(action)) signOut();
                    if("cvplus://close".equals(action)) finish();
                    if(sync.isEnabled()) {
                        if("cvplus://second".equals(action))openSecond();
                        if(!offline && !services && DASHBOARD.equals(w.getUrl()) && action.matches("cvplus://tile/(range|grades|absences|agenda|lessons|homework|board|talks|notes|reports)"))
                            load(r.getUrl().getLastPathSegment());
                        if("cvplus://refresh".equals(action)) refresh(data.optString("month"));
                        if(action.matches("cvplus://month/20[0-9]{2}(0[1-9]|1[0-2])")) refresh(r.getUrl().getLastPathSegment());
                        if(keepSession && "cvplus://categories".equals(action))chooseAlerts();
                        if(keepSession && "cvplus://alerts".equals(action)){
                            boolean enabled=!prefs.getBoolean("notify",true);
                            prefs.edit().putBoolean("notify",enabled).apply();
                            if(!enabled)RegisterJob.clearAlert(RegistroActivity.this);
                            if(enabled && android.os.Build.VERSION.SDK_INT>=33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=0)
                                requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},70);
                            deliver();
                        }
                        if(keepSession && "cvplus://background".equals(action)) {
                            if(prefs.getBoolean("background",false))RegisterJob.disable(RegistroActivity.this);
                            else if(RegisterJob.enable(RegistroActivity.this)){
                                if(prefs.getBoolean("notify",true) && android.os.Build.VERSION.SDK_INT>=33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=0)
                                    requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},70);
                            }else Toast.makeText(RegistroActivity.this,"Attiva prima la copia offline",Toast.LENGTH_SHORT).show();
                            deliver();
                        }
                        if(!offline && action.matches("cvplus://file/(board|materials)/[0-9]+/[0-9]+"))
                            download(r.getUrl().getPathSegments());
                        if("cvplus://portal".equals(action) && !offline) openServices();
                        if(keepSession && "cvplus://copy".equals(action)) {
                            if(prefs.getBoolean("copy",false)) {
                                forgetCopy();
                                if(offline){finish();return true;}
                            } else if(!offline) {
                                prefs.edit().putBoolean("copy",true).apply();
                                saveCopy();
                            }
                            deliver();
                        }
                    }
                }
                return true;
            }
            @Override public void onPageFinished(WebView w,String url) {
                if(DASHBOARD.equals(url) && DASHBOARD.equals(w.getUrl())) {
                    ready=true;
                    deliver();
                }
            }
        });
        dashboard.setOnTouchListener(new View.OnTouchListener(){
            float origin, x;
            boolean top;
            public boolean onTouch(View v,MotionEvent e){
                if(e.getActionMasked()==MotionEvent.ACTION_DOWN){
                    origin=e.getY(); x=e.getX(); top=!v.canScrollVertically(-1);
                } else if(e.getActionMasked()==MotionEvent.ACTION_UP && top &&
                    e.getY()-origin>dp(100) && Math.abs(e.getX()-x)<dp(55) && sync.isEnabled()) refresh(data.optString("month"));
                return false;
            }
        });
        content.addView(dashboard,new LinearLayout.LayoutParams(FULL,0,1));
        dashboard.loadUrl(DASHBOARD);
    }
    private void chooseAlerts() {
        String[] labels={"Valutazioni","Assenze","Compiti","Circolari"};
        boolean[] selected=new boolean[labels.length];
        for(int i=0;i<selected.length;i++)
            selected[i]=prefs.getBoolean("alert."+RegisterJob.SECTIONS[i],true);
        new android.app.AlertDialog.Builder(this)
            .setTitle("Categorie di avvisi")
            .setMultiChoiceItems(labels,selected,(d,index,checked)->selected[index]=checked)
            .setNegativeButton("Annulla",null)
            .setPositiveButton("Salva",(d,which)->{
                android.content.SharedPreferences.Editor editor=prefs.edit();
                for(int i=0;i<selected.length;i++)
                    editor.putBoolean("alert."+RegisterJob.SECTIONS[i],selected[i]);
                editor.apply();
                RegisterJob.clearAlert(this);
                deliver();
            }).show();
    }
    private void deliver() {
        if(!DASHBOARD.equals(dashboard.getUrl()) || data==null) return;
        String theme=getIntent().getBooleanExtra("dark",false)?"dark":"light";
        try {
            data.put("language",prefs.getString("language","it"));
            data.put("quickLinks",prefs.getString("quickLinks","012345"));
            data.put("layoutOrder",prefs.getString("layoutOrder","mvasel"));
            data.put("slot",Profiles.second?2:1);
            data.put("canOpenSecond",canOpenSecond());
            int enabled=0;
            for(String section:RegisterJob.SECTIONS)
                if(prefs.getBoolean("alert."+section,true))enabled++;
            data.put("alertCount",enabled);
            data.put("lastBackground",prefs.getString("lastBackground",""));
            data.put("notify",prefs.getBoolean("notify",true));
            data.put("background",prefs.getBoolean("background",false));
            data.put("alerts",getSystemService(android.app.NotificationManager.class).areNotificationsEnabled());
            data.put("offline",offline);
            data.put("copy",prefs.getBoolean("copy",false));
        } catch(JSONException impossible) {return;}
        String payload=android.util.Base64.encodeToString(data.toString().getBytes(
            java.nio.charset.StandardCharsets.UTF_8),android.util.Base64.NO_WRAP);
        dashboard.evaluateJavascript("receive('"+payload+"','"+updated+"','"+theme+"',"+keepSession+")",ok->{
            if(isFinishing() || isDestroyed()) return;
            sync.setEnabled(true);
            if(!"true".equals(ok)){
                Toast.makeText(this,"Impossibile visualizzare il registro.",Toast.LENGTH_LONG).show();
                finish();
            }
        });
    }
    @Override public void onBackPressed(){
        if(services){
            if(sync.isEnabled())load();else finish();
            return;
        }
        if(!ready){super.onBackPressed();return;}
        dashboard.evaluateJavascript("liveBack()",handled->{
            if(!"true".equals(handled)) finish();
        });
    }
    @Override protected void onResume() {
        super.onResume();
        RegisterJob.visible=true;
        RegisterJob.revision++;
        if(ready && dashboard!=null && DASHBOARD.equals(dashboard.getUrl())) {
            boolean alerts=getSystemService(android.app.NotificationManager.class).areNotificationsEnabled();
            dashboard.evaluateJavascript("if(profile && profile.alerts!=="+alerts+"){profile.alerts="+alerts+
                    ";if(document.body.dataset.screen==='sync')liveRender();}",null);
        }
        if(!services && ready && sync.isEnabled() && android.os.SystemClock.elapsedRealtime()-refreshed>300000)
            refresh(data.optString("month"));
    }
    @Override protected void onStop() {
        if (keepSession && portal!=null) CookieManager.getInstance().flush();
        RegisterJob.visible=false;
        super.onStop();
    }
    @Override protected void onDestroy() {
        generation++;
        endProgress();
        placeholder=null;
        data=null;
        if (portal!=null) {
            content.removeAllViews();
            ready=false;
            if(dashboard!=null) dashboard.destroy();
            portal.stopLoading();
            portal.clearHistory();
            portal.clearCache(true);
            portal.destroy();
            portal=null;
            if (!keepSession) {
                CookieManager.getInstance().removeAllCookies(done -> CookieManager.getInstance().flush());
                WebStorage.getInstance().deleteOrigin("https://"+HOST);
            }
        }
        super.onDestroy();
    }
}
