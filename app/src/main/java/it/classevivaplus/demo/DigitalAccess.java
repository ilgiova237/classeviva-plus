package it.classevivaplus.demo;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.widget.CheckBox;
import android.widget.Toast;
import androidx.browser.customtabs.CustomTabsIntent;
import android.content.ActivityNotFoundException;

// Only the destination is remembered. The provider owns the entire login flow.
final class DigitalAccess {
    private static final String OFFICIAL="eu.spaggiari.classevivafamiglia";
    private static final String WEB="https://web.spaggiari.eu/";
    private static SharedPreferences settings(Activity a) {
        return a.getSharedPreferences("digitalAccess",Activity.MODE_PRIVATE);
    }
    static boolean resume(Activity a) {
        int choice=settings(a).getInt("destination",0);
        if(choice==0)return false;
        if(open(a,choice))return true;
        settings(a).edit().clear().apply();
        choose(a);
        return true;
    }
    // The browser alone handles authentication. No navigation callbacks or JS bridge.
    private static boolean portal(Activity a) {
        Uri site = Uri.parse(WEB);
        try {
            new CustomTabsIntent.Builder()
                .setShowTitle(true)
                .setShareState(CustomTabsIntent.SHARE_STATE_OFF)
                .build().launchUrl(a, site);
            return true;
        } catch (ActivityNotFoundException | SecurityException unavailable) {
            Toast.makeText(a, "Browser non disponibile. Prova con l’app ufficiale.",
                Toast.LENGTH_LONG).show();
            return false;
        }
    }

    private static boolean open(Activity a,int choice){
        if(choice==2)return portal(a);
        if(choice!=1)return false;
        Intent intent=a.getPackageManager().getLaunchIntentForPackage(OFFICIAL);
        if(intent!=null)try{
            a.startActivity(intent);
            return true;
        }catch(android.content.ActivityNotFoundException | SecurityException ignored){}
        Toast.makeText(a,"App ufficiale non disponibile. Puoi usare il sito.",Toast.LENGTH_LONG).show();
        return false;
    }
    static void choose(Activity a){
        int saved=settings(a).getInt("destination",0);
        CheckBox remember=new CheckBox(a);
        remember.setText("Apri automaticamente all’avvio della beta");
        remember.setChecked(saved!=0);
        String current=saved==1?"App ufficiale":saved==2?"Portale web":"Disattivata";
        AlertDialog dialog=new AlertDialog.Builder(a)
            .setTitle("Accesso SPID o CIE")
            .setMessage("Scegli Portale web per aprire web.spaggiari.eu nel browser. Accedi con SPID o CIE e consulta il registro sul sito. Chiudere la scheda non equivale a uscire dall’account. Per disconnetterti usa Esci sul sito o nell’app ufficiale.\n\nApertura automatica · "+current)
            .setView(remember)
            .setPositiveButton("App ufficiale",null)
            .setNegativeButton("Portale web",null)
            .setNeutralButton(saved==0?"Annulla":"Disattiva apertura",(d,w)->settings(a).edit().clear().apply())
            .show();
        for(int i=1;i<=2;i++){
            int choice=i;
            dialog.getButton(i==1?AlertDialog.BUTTON_POSITIVE:AlertDialog.BUTTON_NEGATIVE).setOnClickListener(v->{
                if(!open(a,choice))return;
                settings(a).edit().putInt("destination",remember.isChecked()?choice:0).apply();
                dialog.dismiss();
            });
        }
    }
}
