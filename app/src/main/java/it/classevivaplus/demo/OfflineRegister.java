package it.classevivaplus.demo;

import android.content.Context;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.AtomicFile;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import org.json.JSONObject;

// One snapshot per profile. No credentials or WebView storage in this snapshot.
final class OfflineRegister {
    private static final String ALIAS = Profiles.storage("register.v1");
    private final AtomicFile file;

    OfflineRegister(Context context) {
        file = new AtomicFile(new File(context.getNoBackupFilesDir(), ALIAS));
    }
    private SecretKey key(boolean create) throws Exception {
        KeyStore store = KeyStore.getInstance("AndroidKeyStore");
        store.load(null);
        SecretKey existing = (SecretKey) store.getKey(ALIAS, null);
        if (existing != null || !create) return existing;
        KeyGenerator generator = KeyGenerator.getInstance("AES", "AndroidKeyStore");
        generator.init(new KeyGenParameterSpec.Builder(ALIAS,
            KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
        return generator.generateKey();
    }
    void clear() {
        file.delete();
        try {
            KeyStore store = KeyStore.getInstance("AndroidKeyStore");
            store.load(null);
            store.deleteEntry(ALIAS);
        } catch (Exception ignored) {}
    }
    // Carry forward transient failures only. Never restore denied sections or replace an authoritative empty response.
    static void recover(JSONObject old, JSONObject fresh) throws org.json.JSONException {
        org.json.JSONArray interrupted=fresh.optJSONArray("interrupted");
        if(old==null || interrupted==null || !old.getString("identity").equals(fresh.getString("identity")))return;
        JSONObject stale=new JSONObject();
        JSONObject previous=old.optJSONObject("stale");
        for(String key:new String[]{"grades","absences","homework","board","materials","notes","reports","teachers","payments","talks","messages","agenda","lessons"}){
            // An empty fallback after an interruption is not an authoritative empty list.
            org.json.JSONArray partial=fresh.optJSONArray("partial");
            boolean emptyFallback=false;
            if(partial!=null && fresh.optJSONArray(key)!=null && fresh.optJSONArray(key).length()==0)
                for(int n=0;n<partial.length();n++)
                    if(key.equals(partial.optString(n)))emptyFallback=true;
            if((!fresh.isNull(key) && !emptyFallback) || old.optJSONArray(key)==null)continue;
            if((key.equals("agenda")||key.equals("lessons"))&&!old.optString("month").equals(fresh.optString("month")))continue;
            for(int i=0;i<interrupted.length();i++){
                if(!key.equals(interrupted.optString(i)))continue;
                fresh.put(key,old.getJSONArray(key));
                JSONObject times=old.optJSONObject("fetchedAt");
                String last=times==null?old.optString("saved"):times.optString(key,old.optString("saved"));
                stale.put(key,previous!=null && previous.has(key)?previous.getString(key):last);
                if(fresh.optJSONObject("fetchedAt")!=null)fresh.getJSONObject("fetchedAt").remove(key);
                break;
            }
        }
        fresh.put("stale",stale);
    }
    boolean save(JSONObject snapshot) {
        FileOutputStream stream = null;
        try {
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, key(true));
            byte[] encrypted = cipher.doFinal(snapshot.toString().getBytes(StandardCharsets.UTF_8));
            if (cipher.getIV().length != 12) return false;
            stream = file.startWrite();
            stream.write(cipher.getIV());
            stream.write(encrypted);
            file.finishWrite(stream);
            return true;
        } catch (Exception ex) {
            if (stream != null) file.failWrite(stream);
            return false;
        }
    }
    JSONObject read() {
        try {
            byte[] bytes = file.readFully();
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, key(false), new GCMParameterSpec(128, bytes, 0, 12));
            return new JSONObject(new String(cipher.doFinal(bytes, 12, bytes.length-12), StandardCharsets.UTF_8));
        } catch (Exception ex) {
            return null;
        }
    }
}
