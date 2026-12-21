package it.classevivaplus.demo;

import android.app.Application;
import android.os.Build;
import android.webkit.WebView;

/** Each slot owns its WebView storage, preferences, offline key and scheduler ID. */
public final class Profiles extends Application {
    static boolean second;
    static String storage(String base) {
        return second ? base + ".second" : base;
    }
    @Override public void onCreate() {
        super.onCreate();
        if (Build.VERSION.SDK_INT >= 28 && getProcessName().equals(getPackageName()+":second")) {
            WebView.setDataDirectorySuffix("second");
            second = true;
        }
    }
    public static final class SecondActivity extends RegistroActivity {}
    public static final class SecondJob extends RegisterJob {}
}
