package it.classevivaplus.demo;

import android.app.Activity;
import android.content.res.Configuration;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;

public class MainActivity extends Activity {
    private WebView page;
    @Override public void onCreate(Bundle state) {
        int mode = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        if (mode == Configuration.UI_MODE_NIGHT_YES) {
            setTheme(android.R.style.Theme_Material_NoActionBar);
        }
        super.onCreate(state);
        getWindow().setStatusBarColor(0xffd00000);
        page = new WebView(this);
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
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (request.isForMainFrame() && request.hasGesture()
                        && "cvplus://registro".equals(request.getUrl().toString())) {
                    view.evaluateJavascript("document.documentElement.dataset.appearance", appearance -> {
                        if (!isFinishing() && !isDestroyed()) {
                            startActivity(new android.content.Intent(MainActivity.this, RegistroActivity.class)
                                .putExtra("dark", "\"dark\"".equals(appearance)));
                        }
                    });
                    return true;
                }
                return !request.getUrl().toString().startsWith("file:///android_asset/index.html");
            }
        });
        setContentView(page);
        if (state == null || page.restoreState(state) == null)
            page.loadUrl("file:///android_asset/index.html");
    }
    @Override protected void onSaveInstanceState(Bundle state) {
        page.saveState(state);
        super.onSaveInstanceState(state);
    }
    @Override public void onBackPressed() {
        if (page.canGoBack()) page.goBack();
        else super.onBackPressed();
    }
}
