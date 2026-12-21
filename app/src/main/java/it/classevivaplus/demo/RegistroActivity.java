package it.classevivaplus.demo;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import org.json.*;

public final class RegistroActivity extends Activity {
    private static final String HOST = "web.spaggiari.eu";
    private static final String LOGIN = "https://" + HOST + "/home/app/default/login.php";
    private static final int RED = 0xffd00000;
    private int INK = 0xff171717, MUTED = 0xff686868;
    private int surface = 0xfffafafa, background = 0xfff0f0f0;
    private int positive = 0xff466c00, negative = 0xffa00000;
    private static final int FULL = -1, AUTO = -2;
    private final String[] keys = {"grades","agenda","lessons"};
    private final String[] labels = {"Voti","Agenda","Lezioni"};
    private LinearLayout root, content;
    private WebView portal;
    private TextView status;
    private Button sync;
    private JSONObject data;
    private int generation, selected;
    private String updated;
    private Typeface regular, heavy;
    private ProgressBar loading;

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
        regular = Typeface.createFromAsset(getAssets(), "Gilroy-Regular.otf");
        heavy = Typeface.createFromAsset(getAssets(), "Gilroy-Bold.otf");
        if (getIntent().getBooleanExtra("dark", false)) {
            INK = 0xfffafafa;
            MUTED = 0xffd1d1d1;
            surface = 0xff353535;
            background = 0xff222222;
            positive = 0xffc5e886;
            negative = 0xffffb6b6;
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
        bar.addView(text("Il mio registro",19,Color.WHITE,true),new LinearLayout.LayoutParams(0,AUTO,1));
        bar.addView(button("Esci",v -> finish()));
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
        ScrollView scroll = new ScrollView(this);
        LinearLayout intro = layout(LinearLayout.VERTICAL);
        intro.setPadding(dp(6),dp(20),dp(6),dp(16));
        intro.addView(text("Consulta i tuoi dati",25,INK,true));
        intro.addView(text("Voti dell’anno, agenda e lezioni dei prossimi sette giorni.",17,INK,false));
        intro.addView(text("1   Accedi su web.spaggiari.eu e scegli il tuo profilo.",16,INK,true));
        intro.addView(text("2   Tocca «Leggi dati» dopo l’accesso.",16,INK,true));
        intro.addView(text("La beta legge i dati tramite API web non ufficialmente documentate. Le funzioni del portale restano reali. Usa Esci per chiudere la sessione locale e tornare alla demo.",15,MUTED,false));
        intro.addView(button("Apri web.spaggiari.eu", v -> openPortal()));
        scroll.addView(intro);
        content.addView(scroll);
    }
    private static boolean allowed(Uri url) {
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
                if (allowed(Uri.parse(url)) && url.equals(w.getUrl())) sync.setEnabled(true);
            }
            @Override public void onReceivedError(WebView w,WebResourceRequest r,WebResourceError e) {
                if (r.isForMainFrame()) status.setText("Pagina non disponibile. Controlla la rete e riprova.");
            }
        });
        status.setText("https://web.spaggiari.eu");
        content.addView(portal,new LinearLayout.LayoutParams(FULL,0,1));
        sync = button("Leggi dati",v -> load());
        sync.setEnabled(false);
        content.addView(sync,FULL,AUTO);
        CookieManager.getInstance().removeAllCookies(done -> {
            if (portal != null && !isFinishing()) portal.loadUrl(LOGIN);
        });
    }
    private void load() {
        if (portal.getUrl()==null || !allowed(Uri.parse(portal.getUrl()))) {
            failure("login");
            return;
        }
        StringBuilder script = new StringBuilder();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(getAssets().open("registro.js"),"UTF-8"))) {
            String line;
            while ((line=r.readLine())!=null) script.append(line).append('\n');
        } catch (IOException ex) { failure("format"); return; }
        int id = ++generation;
        sync.setEnabled(false);
        loading.setVisibility(View.VISIBLE);
        status.setText("Lettura da web.spaggiari.eu…");
        portal.evaluateJavascript(script.toString(), ok -> {
            if (id!=generation) return;
            if ("true".equals(ok)) poll(id,100);
            else failure("login");
        });
    }
    private void poll(int id,int remaining) {
        root.postDelayed(() -> {
            if (generation!=id || isFinishing()) return;
            portal.evaluateJavascript("(()=>{const r=window.__cvPlusRead;if(!r||!r.value)return null;delete window.__cvPlusRead;return r.value})()", value -> {
                if (generation!=id || isFinishing()) return;
                if (value==null || "null".equals(value)) {
                    if (remaining>0) poll(id,remaining-1);
                    else failure("network");
                    return;
                }
                try {
                    JSONObject response = new JSONObject(value);
                    if (response.has("error")) { failure(response.optString("error")); return; }
                    loading.setVisibility(View.GONE);
                    if (data != null) Toast.makeText(this, "Registro aggiornato", Toast.LENGTH_SHORT).show();
                    data = response;
                    updated = LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm"));
                    showData();
                } catch (JSONException ex) { failure("format"); }
            });
        },200);
    }
    private void failure(String reason) {
        loading.setVisibility(View.GONE);
        sync.setEnabled(true);
        String msg;
        switch (reason) {
            case "login": msg="Completa l’accesso su web.spaggiari.eu e riprova."; break;
            case "network": msg="Connessione interrotta o scaduta. Riprova."; break;
            default: msg="Dati non disponibili per questo profilo o API non compatibile.";
        }
        if (data!=null) msg+=" Ultima lettura alle "+updated+".";
        status.setText(msg);
    }
    private void showData() {
        portal.setVisibility(View.GONE);
        while (content.getChildCount()>1) content.removeViewAt(1);
        status.setText(data.optString("profile")+"  ·  Aggiornato alle "+updated);
        LinearLayout tabs = layout(LinearLayout.HORIZONTAL);
        for (int i=0;i<keys.length;i++) {
            final int index=i;
            Button b = button(labels[i],v -> { selected=index; showData(); });
            if (i!=selected) { b.setBackgroundColor(surface); b.setTextColor(INK); }
            tabs.addView(b,new LinearLayout.LayoutParams(0,AUTO,1));
        }
        content.addView(tabs);
        JSONArray rows = data.optJSONArray(keys[selected]);
        content.addView(text((selected==0 ? "Anno scolastico" : "Oggi e prossimi 6 giorni")+
                (rows==null ? "" : "  ·  "+rows.length()),14,MUTED,true));
        ListView list = new ListView(this);
        list.setDivider(null);
        list.setPadding(dp(12),0,dp(12),dp(8));
        list.setAdapter(new BaseAdapter() {
            public int getCount() { return rows==null ? 0 : rows.length(); }
            public JSONArray getItem(int i) { return rows.optJSONArray(i); }
            public long getItemId(int i) { return i; }
            public boolean isEnabled(int i) { return false; }
            public boolean areAllItemsEnabled() { return false; }
            public View getView(int i,View old,ViewGroup parent) { return card(getItem(i)); }
        });
        if (rows==null || rows.length()==0)
            content.addView(text(rows==null ? "Sezione non disponibile." : "Nessun elemento nel periodo.",16,INK,false));
        list.setOnTouchListener(new View.OnTouchListener(){
            float origin;
            boolean ready;
            public boolean onTouch(View v,MotionEvent e){
                switch(e.getActionMasked()){
                    case MotionEvent.ACTION_DOWN:
                        origin=e.getY();
                        ready=!v.canScrollVertically(-1);
                        break;
                    case MotionEvent.ACTION_UP:
                        if(ready && e.getY()-origin>dp(100) && sync.isEnabled() && !v.canScrollVertically(-1))
                            load();
                        ready=false;
                        break;
                    case MotionEvent.ACTION_CANCEL: ready=false; break;
                }
                return false;
            }
        });
        content.addView(list,new LinearLayout.LayoutParams(FULL,0,1));
        sync.setText("Aggiorna");
        sync.setEnabled(true);
        content.addView(sync,FULL,AUTO);
    }
    private View card(JSONArray row) {
        LinearLayout wrap = layout(LinearLayout.VERTICAL);
        wrap.setPadding(0,dp(8),0,0);
        if (row==null) return wrap;
        LinearLayout body = layout(LinearLayout.VERTICAL);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(surface);
        bg.setCornerRadius(dp(14));
        body.setBackground(bg);
        body.setPadding(0,dp(6),0,dp(6));
        wrap.addView(body);
        String date = row.optString(0);
        if (date.length()>=10) {
            try { date=LocalDate.parse(date.substring(0,10)).format(DateTimeFormatter.ofPattern("dd/MM/yyyy")); }
            catch (java.time.DateTimeException ignored) {}
        }
        body.addView(text(date,13,MUTED,false));
        LinearLayout title = layout(LinearLayout.HORIZONTAL);
        title.addView(text(row.optString(1),16,INK,true),new LinearLayout.LayoutParams(0,AUTO,1));
        if (row.length()>4) {
            String color=row.optString(5);
            int tint = "green".equals(color) ? positive : "red".equals(color) ? negative : INK;
            TextView mark = text(row.optString(4), 19, tint, true);
            mark.setPadding(dp(6), 0, dp(6), 0);
            mark.setGravity(Gravity.CENTER);
            mark.setMinWidth(dp(48));
            mark.setMinHeight(dp(48));
            GradientDrawable badge = new GradientDrawable();
            badge.setColor((tint & 0x00ffffff) | 0x26000000);
            badge.setCornerRadius(dp(24));
            mark.setBackground(badge);
            title.setGravity(Gravity.CENTER_VERTICAL);
            title.addView(mark, 0);
        }
        body.addView(title);
        if (!row.optString(2).isEmpty()) body.addView(text(row.optString(2),14,MUTED,false));
        if (!row.optString(3).isEmpty()) body.addView(text(row.optString(3),15,INK,false));
        return wrap;
    }
    @Override protected void onDestroy() {
        generation++;
        data=null;
        if (portal!=null) {
            content.removeAllViews();
            portal.stopLoading();
            portal.clearHistory();
            portal.clearCache(true);
            portal.destroy();
            portal=null;
            CookieManager.getInstance().removeAllCookies(done -> CookieManager.getInstance().flush());
            WebStorage.getInstance().deleteOrigin("https://"+HOST);
        }
        super.onDestroy();
    }
}
