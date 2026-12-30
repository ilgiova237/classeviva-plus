package it.classevivaplus.demo;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.util.Locale;

// CieID handoff adapted with permission from Federico Scutariu's Skoolio.
// See THIRD_PARTY.md. No JS bridge, injected script or session export.
public final class IdentityActivity extends Activity {
    private static final int CIE=901;
    private static final String START="https://web.spaggiari.eu/home/app/default/login.php";
    private WebView browser;
    private TextView origin;
    private Button done;
    private boolean waiting,failed;
    private static boolean canReturn(Uri u){
        return secure(u)&&RegistroActivity.allowed(u)&&u.getPath()!=null&&
            !u.getPath().toLowerCase(Locale.ROOT).endsWith("/login.php");
    }

    static boolean secure(Uri u){
        if(u==null||!"https".equals(u.getScheme())||u.getHost()==null||
                u.getUserInfo()!=null||(u.getPort()!=-1&&u.getPort()!=443))return false;
        String host=u.getHost();
        return host.length()<=253 && host.matches("[a-zA-Z0-9.-]+") &&
            (host.equalsIgnoreCase(u.getEncodedAuthority())||
            (host+":443").equalsIgnoreCase(u.getEncodedAuthority()));
    }
    private static boolean cie(Uri u){
        return secure(u) && "idserver.servizicie.interno.gov.it".equalsIgnoreCase(u.getHost());
    }
    private void report(String text){
        done.setEnabled(false);
        origin.setText(text);
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        LinearLayout root=new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setOnApplyWindowInsetsListener((v,i)->{
            v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),
                i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
            return i;
        });
        origin=new TextView(this);
        origin.setPadding(24,18,24,18);
        origin.setTextColor(Color.WHITE);
        origin.setBackgroundColor(0xff9f121c);
        origin.setTextSize(15);
        root.addView(origin,-1,-2);
        browser=new WebView(this);
        browser.setSaveEnabled(false);
        browser.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        root.addView(browser,new LinearLayout.LayoutParams(-1,0,1));
        LinearLayout actions=new LinearLayout(this);
        Button cancel=new Button(this);
        cancel.setText("Annulla");
        cancel.setOnClickListener(v->finish());
        actions.addView(cancel);
        done=new Button(this);
        done.setText("Apri il mio registro");
        done.setAllCaps(false);
        done.setOnClickListener(v->{
            String url=browser.getUrl();
            if(waiting||failed||url==null||!canReturn(Uri.parse(url)))return;
            done.setEnabled(false);
            CookieManager.getInstance().flush();
            setResult(RESULT_OK);
            finish();
        });
        actions.addView(done,new LinearLayout.LayoutParams(0,-2,1));
        root.addView(actions,-1,-2);
        setContentView(root);
        report("Connessione a web.spaggiari.eu…");
        WebSettings settings=browser.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSaveFormData(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setSupportMultipleWindows(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(browser,false);
        browser.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){
                Uri u=r.getUrl();
                if(!r.isForMainFrame())return !secure(u);
                if(!secure(u)){
                    report("Collegamento non supportato. Puoi usare il browser esterno.");
                    return true;
                }
                if(cie(u)&&u.getPath()!=null&&u.getPath().endsWith("/OpenApp")){
                    if(!waiting)launchCie(u);
                    return true;
                }
                return false;
            }
            @Override public void onPageStarted(WebView w,String url,android.graphics.Bitmap icon){
                Uri u=Uri.parse(url);
                failed=false;
                if(!secure(u)){w.stopLoading();report("Indirizzo non supportato");return;}
                report("https://"+u.getHost().toLowerCase(Locale.ROOT));
            }
            @Override public void onPageFinished(WebView w,String url){
                if(!url.equals(w.getUrl())||waiting||isFinishing())return;
                Uri u=Uri.parse(url);
                if(!failed&&canReturn(u)){
                    origin.setText("web.spaggiari.eu · Completa l’accesso e scegli il profilo");
                    if(!done.isEnabled()){
                        done.setEnabled(true);
                        done.announceForAccessibility(done.getText());
                    }
                }
            }
            @Override public void onReceivedError(WebView w,WebResourceRequest r,WebResourceError e){
                if(r.isForMainFrame()){failed=true;report("Pagina non disponibile. Annulla e riprova.");}
            }
            @Override public void onReceivedHttpError(WebView w,WebResourceRequest r,WebResourceResponse response){
                if(r.isForMainFrame()){failed=true;report("Errore del servizio. Annulla e riprova.");}
            }
        });
        browser.loadUrl(START);
    }
    private void launchCie(Uri u){
        Intent intent=new Intent(Intent.ACTION_VIEW,u);
        intent.setClassName("it.ipzs.cieid","it.ipzs.cieid.BaseActivity");
        try{
            waiting=true;
            report("Completa l’accesso in CieID");
            startActivityForResult(intent,CIE);
        }catch(android.content.ActivityNotFoundException|SecurityException ex){
            waiting=false;
            report("CieID non disponibile. Controlla l’installazione o usa il browser.");
        }
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request!=CIE||!waiting)return;
        waiting=false;
        String next=result!=RESULT_OK||data==null?null:data.getStringExtra("URL");
        Uri u=next==null?null:Uri.parse(next);
        if(secure(u)&&(cie(u)||RegistroActivity.allowed(u)))browser.loadUrl(next);
        else report("Rientro da CieID non completato. Annulla e riprova.");
    }
    @Override public void onBackPressed(){if(browser.canGoBack())browser.goBack();else finish();}
    @Override protected void onDestroy(){
        browser.stopLoading();
        ((ViewGroup)browser.getParent()).removeView(browser);
        browser.destroy();
        super.onDestroy();
    }
}
