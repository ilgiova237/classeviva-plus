package it.classevivaplus.demo;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.provider.MediaStore;
import android.widget.Toast;
import com.google.zxing.*;
import com.google.zxing.common.HybridBinarizer;
import java.io.InputStream;
import java.util.Collections;

final class LocalTools {
    static final int PHOTO=101, PICK=102, ALERT=103;
    static boolean open(Activity a, String url) {
        try {
            switch(url) {
                case "cvplus://updates":
                    ReleaseCheck.start(a);
                    return true;
                case "cvplus://scan":
                    a.startActivity(new Intent(a,ScannerActivity.class));
                    return true;
                case "cvplus://photo":
                    a.startActivityForResult(new Intent(MediaStore.ACTION_IMAGE_CAPTURE),PHOTO);
                    return true;
                case "cvplus://pick":
                    a.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"),PICK);
                    return true;
                case "cvplus://notify":
                    if (android.os.Build.VERSION.SDK_INT>=33 &&
                        a.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=0)
                        a.requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},ALERT);
                    else notifyTest(a);
                    return true;
                default: return false;
            }
        } catch(ActivityNotFoundException | SecurityException ex) {
            Toast.makeText(a,"Funzione non disponibile su questo dispositivo.",Toast.LENGTH_LONG).show();
            return true;
        }
    }

    static void notifyTest(Activity a) {
        NotificationManager manager=a.getSystemService(NotificationManager.class);
        NotificationChannel channel=new NotificationChannel("demo","Prove locali",NotificationManager.IMPORTANCE_DEFAULT);
        channel.setShowBadge(true);
        manager.createNotificationChannel(channel);
        if (!manager.areNotificationsEnabled() || manager.getNotificationChannel("demo").getImportance()==0) {
            new AlertDialog.Builder(a).setTitle("Notifiche disattivate")
                .setMessage("Consenti gli avvisi di ClasseViva+ nelle impostazioni Android, poi riprova.")
                .setNegativeButton("Chiudi",null)
                .setPositiveButton("Impostazioni",(d,i)->{
                    try{a.startActivity(new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                        .putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,a.getPackageName()));}
                    catch(ActivityNotFoundException e){Toast.makeText(a,"Apri Impostazioni sul telefono",Toast.LENGTH_LONG).show();}
                }).show();
            return;
        }
        PendingIntent open=PendingIntent.getActivity(a,0,new Intent(a,MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP),PendingIntent.FLAG_IMMUTABLE);
        manager.notify(1,new Notification.Builder(a,"demo")
            .setSmallIcon(a.getResources().getIdentifier("mark","drawable",a.getPackageName()))
            .setContentTitle("ClasseViva+ · Prova locale")
            .setContentText("Le notifiche locali sono attive.")
            .setContentIntent(open).setAutoCancel(true).setNumber(1).build());
    }

    static void read(Activity a,int request,Intent data) {
        new Thread(()->{
            Bitmap preview=null;
            String title="Lettore",message="Codice non riconosciuto. Prova con un’immagine nitida e ravvicinata.";
            try {
                Bitmap img;
                if(request==PHOTO) img=data.getParcelableExtra("data");
                else {
                    Uri uri=data.getData();
                    if(uri==null||!"content".equals(uri.getScheme()))throw new IllegalArgumentException();
                    BitmapFactory.Options opts=new BitmapFactory.Options();
                    opts.inJustDecodeBounds=true;
                    try(InputStream in=a.getContentResolver().openInputStream(uri)){
                        BitmapFactory.decodeStream(in,null,opts);
                    }
                    if(opts.outHeight<=0||opts.outWidth<=0)throw new IllegalArgumentException();
                    opts.inSampleSize=1;
                    while(Math.max(opts.outHeight,opts.outWidth)/opts.inSampleSize>1800)opts.inSampleSize*=2;
                    opts.inJustDecodeBounds=false;
                    try(InputStream in=a.getContentResolver().openInputStream(uri)){
                        img=BitmapFactory.decodeStream(in,null,opts);
                    }
                }
                if(img!=null){
                    int w=img.getWidth(),h=img.getHeight();
                    if((long)w*h>4000000)throw new IllegalArgumentException();
                    preview=img;
                    int[] pixels=new int[w*h];
                    img.getPixels(pixels,0,w,0,0,w,h);
                    Result result=decode(w,h,pixels);
                    title="Codice · "+result.getBarcodeFormat();
                    message=result.getText();
                }
            } catch(Exception ignored) {}
            final Bitmap image=preview;
            final String caption=title,body=message;
            a.runOnUiThread(()->{
                if(a.isFinishing()||a.isDestroyed())return;
                AlertDialog.Builder dialog=new AlertDialog.Builder(a).setTitle(caption).setMessage(body);
                if(image!=null){
                    android.widget.ImageView picture=new android.widget.ImageView(a);
                    picture.setAdjustViewBounds(true);
                    picture.setMaxHeight(a.getResources().getDisplayMetrics().heightPixels/3);
                    picture.setImageBitmap(image);
                    picture.setContentDescription("Immagine selezionata");
                    dialog.setView(picture);
                }
                if(image!=null)a.getWindow().getDecorView().performHapticFeedback(android.view.HapticFeedbackConstants.VIRTUAL_KEY);
                dialog.setPositiveButton("Chiudi",null).show();
            });
        }).start();
    }
    static Result decode(int w,int h,int[] pixels) throws NotFoundException {
        BinaryBitmap bitmap=new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(w,h,pixels)));
        MultiFormatReader reader=new MultiFormatReader();
        try{return reader.decode(bitmap,Collections.singletonMap(DecodeHintType.TRY_HARDER,true));}
        catch(NotFoundException e){
            reader.reset();
            BinaryBitmap inverted=new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(w,h,pixels).invert()));
            return reader.decode(inverted,Collections.singletonMap(DecodeHintType.TRY_HARDER,true));
        }
    }
}
