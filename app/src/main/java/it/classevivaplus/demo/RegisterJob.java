package it.classevivaplus.demo;

import android.app.*;
import android.app.job.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.webkit.*;
import java.io.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashSet;
import org.json.*;

public class RegisterJob extends JobService {
    private static final int ID=Profiles.second?71:70;
    static final String[] SECTIONS={"grades","absences","homework","board"};
    private static final int[] ID_COLUMNS={9,4,4,5};
    private static final String CHANNEL="registro";
    private static final String HOME="https://web.spaggiari.eu/";
    static boolean visible;
    static int revision;
    private final Handler timer=new Handler(Looper.getMainLooper());
    private JobParameters running;
    private WebView portal;
    private int startRevision;
    private boolean started;

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(Profiles.storage("portal"),MODE_PRIVATE);
    }
    static boolean enable(Context c) {
        if(!prefs(c).getBoolean("resume",false)||!prefs(c).getBoolean("copy",false)) return false;
        JobInfo job=new JobInfo.Builder(ID,new ComponentName(c,Profiles.second?Profiles.SecondJob.class:RegisterJob.class))
            .setPeriodic(30*60*1000L).setPersisted(true)
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build();
        boolean ok=c.getSystemService(JobScheduler.class).schedule(job)==JobScheduler.RESULT_SUCCESS;
        prefs(c).edit().putBoolean("background",ok).apply();
        return ok;
    }
    static void clearAlert(Context c) {
        c.getSystemService(NotificationManager.class).cancel(ID);
    }
    static void disable(Context c) {
        revision++;
        prefs(c).edit().remove("background").remove("lastBackground").apply();
        c.getSystemService(JobScheduler.class).cancel(ID);
        c.getSystemService(NotificationManager.class).cancel(ID);
    }
    private boolean allowedNow() {
        SharedPreferences p=prefs(this);
        return !visible && revision==startRevision && p.getBoolean("resume",false)
            && p.getBoolean("copy",false) && p.getBoolean("background",false);
    }
    @Override public boolean onStartJob(JobParameters args) {
        startRevision=revision;
        if(!allowedNow())return false;
        running=args;
        started=false;
        portal=new WebView(this);
        WebSettings settings=portal.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptEnabled(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(portal,false);
        portal.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r) {
                return !RegistroActivity.allowed(r.getUrl());
            }
            @Override public void onPageFinished(WebView w,String url) {
                if(w!=portal || started || !url.equals(w.getUrl()) || !RegistroActivity.allowed(Uri.parse(url)))return;
                started=true;
                if(!allowedNow()){finishJob();return;}
                try {
                    w.evaluateJavascript(RegistroActivity.script(RegisterJob.this,""),ok->{
                        if(w!=portal)return;
                        if("true".equals(ok))poll(w);else finishJob();
                    });
                } catch(IOException e){finishJob();}
            }
        });
        timer.postDelayed(this::finishJob,45000);
        portal.loadUrl(HOME);
        return true;
    }
    private void poll(WebView w) {
        timer.postDelayed(()->{
            if(w!=portal)return;
            if(!allowedNow()){finishJob();return;}
            w.evaluateJavascript("window.__cvPlusRead?.value || null",value->{
                if(w!=portal)return;
                if("null".equals(value)){poll(w);return;}
                try {
                    if(value!=null && allowedNow())applyResult(new JSONObject(value));
                } catch(JSONException ignored) {}
                finishJob();
            });
        },350);
    }
    private boolean additions(JSONObject old,JSONObject fresh,String key,int index) {
        // An incomplete list isn't a reliable baseline for new-item alerts.
        for(JSONObject snapshot:new JSONObject[]{old,fresh}){
            JSONArray partial=snapshot.optJSONArray("partial");
            if(partial!=null)for(int i=0;i<partial.length();i++)
                if(key.equals(partial.optString(i)))return false;
        }
        JSONArray before=old.optJSONArray(key),after=fresh.optJSONArray(key);
        if(before==null || after==null)return false;
        HashSet<String> seen=new HashSet<>();
        for(int i=0;i<before.length();i++){
            JSONArray row=before.optJSONArray(i);
            if(row==null || row.isNull(index) || row.optString(index).isEmpty())continue;
            seen.add(row.optString(index));
        }
        for(int i=0;i<after.length();i++){
            JSONArray row=after.optJSONArray(i);
            if(row!=null && !row.isNull(index) && !row.optString(index).isEmpty() && !seen.contains(row.optString(index)))return true;
        }
        return false;
    }
    private void applyResult(JSONObject fresh) throws JSONException {
        OfflineRegister cache=new OfflineRegister(this);
        JSONObject old=cache.read();
        String error=fresh.optString("error");
        if(!error.isEmpty() && !"login".equals(error) && !"denied".equals(error))return;
        if(old==null || !error.isEmpty() || !old.getString("identity").equals(fresh.getString("identity"))){
            cache.clear();
            SharedPreferences.Editor changes=prefs(this).edit().remove("copy");
            if ("login".equals(error) || "denied".equals(error)) changes.remove("resume");
            changes.apply();
            disable(this);
            return;
        }
        OfflineRegister.recover(old,fresh);
        int changed=0;
        for(int i=0;i<SECTIONS.length;i++) {
            String key=SECTIONS[i];
            if(prefs(this).getBoolean("alert."+key,true) &&
                additions(old,fresh,key,ID_COLUMNS[i]))changed++;
        }
        fresh.put("saved",LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")));
        if(!cache.save(fresh))return;
        prefs(this).edit().putString("lastBackground",fresh.optString("saved")).apply();
        if(changed==0 || !prefs(this).getBoolean("notify",true))return;
        NotificationManager manager=getSystemService(NotificationManager.class);
        if(!manager.areNotificationsEnabled())return;
        manager.createNotificationChannel(new NotificationChannel(CHANNEL,"Novità del registro",NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open=PendingIntent.getActivity(this,ID,new Intent(this,Profiles.second?Profiles.SecondActivity.class:RegistroActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TASK),PendingIntent.FLAG_IMMUTABLE);
        manager.notify(ID,new Notification.Builder(this,CHANNEL)
            .setSmallIcon(android.R.drawable.ic_dialog_info).setContentTitle(Profiles.second?"ClasseViva+ · Profilo 2":"ClasseViva+ · Profilo 1")
            .setContentText(changed==1?"Ci sono novità nel registro":"Novità in "+changed+" sezioni del registro").setAutoCancel(true)
            .setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(open).build());
    }
    private void finishJob(){
        JobParameters job=running;
        cleanUp();
        if(job!=null)jobFinished(job,false);
    }
    private void cleanUp(){
        timer.removeCallbacksAndMessages(null);
        running=null;
        WebView w=portal;
        portal=null;
        if(w!=null){w.stopLoading();w.destroy();}
    }
    @Override public boolean onStopJob(JobParameters args){cleanUp();return false;}
    @Override public void onDestroy(){cleanUp();super.onDestroy();}
}
