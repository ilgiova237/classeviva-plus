package it.classevivaplus.demo;

import android.app.Activity;
import android.content.res.Configuration;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;

public class MainActivity extends Activity {
    private WebView page;
    private static final String HOME="file:///android_asset/access.html";
    private static final String DEMO="file:///android_asset/index.html";
    @Override public void onCreate(Bundle state) {
        int mode = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        if (mode == Configuration.UI_MODE_NIGHT_YES) {
            setTheme(android.R.style.Theme_Material_NoActionBar);
        }
        super.onCreate(state);
        getWindow().setStatusBarColor(0xffd00000);
        boolean digital=state==null && DigitalAccess.resume(this);
        page = new WebView(this);
        page.setBackgroundColor(mode == Configuration.UI_MODE_NIGHT_YES ? 0xff111111 : 0xfff0f0f0);
        getWindow().setNavigationBarColor(mode == Configuration.UI_MODE_NIGHT_YES ? 0xff111111 : 0xfff0f0f0);
        if (mode != Configuration.UI_MODE_NIGHT_YES)
            getWindow().getDecorView().setSystemUiVisibility(android.view.View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        page.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });
        page.getSettings().setJavaScriptEnabled(true);
        page.getSettings().setDomStorageEnabled(true);
        page.getSettings().setBlockNetworkLoads(true);
        page.getSettings().setAllowFileAccess(false);
        page.getSettings().setAllowContentAccess(false);
        page.setWebViewClient(new WebViewClient() {
            private boolean resumeOnce = !digital && state==null && getSharedPreferences("portal",MODE_PRIVATE).getBoolean("resume",false);
            @Override public void onPageFinished(WebView view,String url) {
                if(resumeOnce && HOME.equals(url)){
                    resumeOnce=false;
                    openRegister(view);
                }
            }
            private void openRegister(WebView view) { openRegister(view,false); }
            private void openRegister(WebView view,boolean digitalLogin) {
                view.evaluateJavascript("document.documentElement.dataset.appearance", appearance -> {
                    if (!isFinishing() && !isDestroyed()) {
                        startActivity(new android.content.Intent(MainActivity.this, RegistroActivity.class)
                            .putExtra("identity",digitalLogin)
                            .putExtra("dark", "\"dark\"".equals(appearance)));
                    }
                });
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if(request.isForMainFrame() && request.hasGesture() && HOME.equals(view.getUrl())
                        && "cvplus://identity".equals(request.getUrl().toString())){
                    openRegister(view,true);
                    return true;
                }
                if(request.isForMainFrame() && request.hasGesture() && "cvplus://digital".equals(request.getUrl().toString())){
                    DigitalAccess.choose(MainActivity.this);
                    return true;
                }
                if (request.isForMainFrame() && request.hasGesture() &&
                        LocalTools.open(MainActivity.this,request.getUrl().toString())) return true;
                if (request.isForMainFrame() && request.hasGesture()
                        && "cvplus://registro".equals(request.getUrl().toString())) {
                    openRegister(view);
                    return true;
                }
                if(request.isForMainFrame() && request.hasGesture() && HOME.equals(view.getUrl())
                        && "cvplus://demo".equals(request.getUrl().toString())){
                    view.loadUrl(DEMO);
                    return true;
                }
                String url=request.getUrl().toString();
                return !HOME.equals(url) && !url.equals(DEMO) && !url.startsWith(DEMO+"#");
            }
        });
        setContentView(page);
        if (state == null || page.restoreState(state) == null)
            page.loadUrl(HOME);
    }
    @Override protected void onPause() {
        if(page!=null)page.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if(page!=null)page.onResume();
    }
    @Override protected void onDestroy() {
        if(page!=null) {
            android.view.ViewParent parent=page.getParent();
            if(parent instanceof android.view.ViewGroup)((android.view.ViewGroup)parent).removeView(page);
            page.stopLoading();
            page.destroy();
        }
        super.onDestroy();
    }
    @Override protected void onSaveInstanceState(Bundle state) {
        page.saveState(state);
        super.onSaveInstanceState(state);
    }
    @Override protected void onActivityResult(int request,int result,android.content.Intent data) {
        super.onActivityResult(request,result,data);
        if(result==RESULT_OK && data!=null && (request==LocalTools.PHOTO||request==LocalTools.PICK))
            LocalTools.read(this,request,data);
    }
    @Override public void onRequestPermissionsResult(int request,String[] permissions,int[] results){
        super.onRequestPermissionsResult(request,permissions,results);
        if(request==LocalTools.ALERT) LocalTools.notifyTest(this);
    }
    @Override public void onBackPressed() {
        page.evaluateJavascript("(()=>{const d=document.querySelector('dialog[open]');if(!d)return false;d.close();return true;})()", closed->{
            if(isFinishing()||isDestroyed()||"true".equals(closed))return;
            if(page.canGoBack())page.goBack();
            else finish();
        });
    }
}
