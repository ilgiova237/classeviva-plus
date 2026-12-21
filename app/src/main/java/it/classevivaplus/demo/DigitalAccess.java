package it.classevivaplus.demo;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.widget.CheckBox;
import android.widget.Toast;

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
    private static boolean open(Activity a,int choice){
        Intent intent=choice==1?a.getPackageManager().getLaunchIntentForPackage(OFFICIAL)
            :new Intent(Intent.ACTION_VIEW,Uri.parse(WEB)).addCategory(Intent.CATEGORY_BROWSABLE);
        if(intent!=null)try{
            a.startActivity(intent);
            return true;
        }catch(android.content.ActivityNotFoundException | SecurityException ignored){}
        Toast.makeText(a,choice==1?"App ufficiale non disponibile. Puoi usare il sito.":"Nessun browser disponibile.",Toast.LENGTH_LONG).show();
        return false;
    }
    static void choose(Activity a){
        int saved=settings(a).getInt("destination",0);
        CheckBox remember=new CheckBox(a);
        remember.setText("Apri automaticamente all’avvio della beta");
        remember.setChecked(saved!=0);
        String current=saved==1?"App ufficiale":saved==2?"Sito Spaggiari":"Disattivata";
        AlertDialog dialog=new AlertDialog.Builder(a)
            .setTitle("Accesso SPID o CIE")
            .setMessage("Accedi nell’app ufficiale o sul sito. La sessione resta lì e non sincronizza i dati nella beta. Per uscire dall’account usa il servizio scelto.\n\nApertura automatica · "+current)
            .setView(remember)
            .setPositiveButton("App ufficiale",null)
            .setNegativeButton("Sito Spaggiari",null)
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
