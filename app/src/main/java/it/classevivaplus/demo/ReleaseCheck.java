package it.classevivaplus.demo;

import android.app.*;
import android.content.*;
import android.net.Uri;
import java.io.*;
import java.net.*;
import org.json.*;

final class ReleaseCheck {
    private static final String REPO="ilgiova237/classeviva-plus";
    private static final String WEB="https://github.com/"+REPO+"/releases";
    static long number(String v){
        if(!v.matches("[0-9]{1,4}\\.[0-9]{1,4}\\.[0-9]{1,4}"))return -1;
        long n=0;
        for(String part:v.split("\\."))n=n*10000+Integer.parseInt(part);
        return n;
    }
    static String latest(JSONArray releases) throws JSONException {
        String best="";
        for(int i=0;i<releases.length();i++){
            JSONObject row=releases.getJSONObject(i);
            String tag=row.optString("tag_name");
            JSONArray assets=row.optJSONArray("assets");
            if(row.optBoolean("draft")||!tag.startsWith("v")||assets==null)continue;
            String v=tag.substring(1);
            if(number(v)<=number(best))continue;
            for(int j=0;j<assets.length();j++)
                if(("ClasseVivaPlus-"+v+".apk").equals(assets.getJSONObject(j).optString("name")))best=v;
        }
        return best;
    }
    private static String fetch() throws Exception {
        HttpURLConnection c=(HttpURLConnection)new URL("https://api.github.com/repos/"+REPO+"/releases?per_page=10").openConnection();
        c.setConnectTimeout(6000);
        c.setReadTimeout(6000);
        c.setInstanceFollowRedirects(false);
        c.setRequestProperty("User-Agent","ClasseVivaPlus-Android");
        try(InputStream in=c.getInputStream(); ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buf=new byte[4096];
            for(int n;(n=in.read(buf))!=-1;){
                if(n+out.size()>1048576)throw new IOException();
                out.write(buf,0,n);
            }
            return latest(new JSONArray(out.toString("UTF-8")));
        }finally{c.disconnect();}
    }
    static void start(Activity a){
        AlertDialog loading=new AlertDialog.Builder(a).setTitle("Aggiornamenti")
            .setMessage("Controllo delle beta su GitHub…").setNegativeButton("Annulla",null).show();
        new Thread(()->{
            String message="Verifica non disponibile. Riprova o consulta le release.";
            String target=WEB;
            try{
                String installed=a.getPackageManager().getPackageInfo(a.getPackageName(),0).versionName;
                String v=fetch();
                if(!v.isEmpty() && number(installed)>=0){
                    if(number(v)>number(installed)){
                        message="Versione installata "+installed+". Disponibile "+v+". Scarica l’APK da GitHub per aggiornare.";
                        target=WEB+"/tag/v"+v;
                    }else message="La versione "+installed+" è aggiornata.";
                }
            }catch(Exception ignored){}
            final String result=message,url=target;
            a.runOnUiThread(()->{
                if(a.isFinishing()||a.isDestroyed()||!loading.isShowing())return;
                loading.dismiss();
                new AlertDialog.Builder(a).setTitle("Aggiornamenti").setMessage(result)
                    .setNegativeButton("Chiudi",null).setPositiveButton("Apri GitHub",(d,i)->{
                        try{a.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url)));}
                        catch(ActivityNotFoundException e){android.widget.Toast.makeText(a,"Browser non disponibile",1).show();}
                    }).show();
            });
        }).start();
    }
}
