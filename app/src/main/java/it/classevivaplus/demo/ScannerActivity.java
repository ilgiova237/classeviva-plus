package it.classevivaplus.demo;

import android.app.*;
import android.content.pm.PackageManager;
import android.graphics.*;
import android.hardware.Camera;
import android.os.Bundle;
import android.view.*;
import android.widget.*;
import com.google.zxing.BinaryBitmap;
import com.google.zxing.MultiFormatReader;
import com.google.zxing.PlanarYUVLuminanceSource;
import com.google.zxing.common.HybridBinarizer;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;

// No frame is written to storage. Only one decode may be pending.
@SuppressWarnings("deprecation")
public final class ScannerActivity extends Activity implements SurfaceHolder.Callback {
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private final AtomicBoolean busy=new AtomicBoolean();
    private SurfaceView surface;
    private Camera camera;
    private boolean visible,ready,showing;
    private TextView status;
    private int dp(int value){return Math.round(value*getResources().getDisplayMetrics().density);}

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        surface=new SurfaceView(this);
        surface.getHolder().addCallback(this);
        root.addView(surface);
        root.addView(new View(this){
            final Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG);
            @Override protected void onDraw(Canvas canvas){
                float x=getWidth()/2f,y=getHeight()/2f,r=Math.min(x,y)*.76f;
                paint.setColor(0x90000000);
                canvas.drawRect(0,0,getWidth(),y-r,paint);
                canvas.drawRect(0,y+r,getWidth(),getHeight(),paint);
                canvas.drawRect(0,y-r,x-r,y+r,paint);
                canvas.drawRect(x+r,y-r,getWidth(),y+r,paint);
                paint.setColor(Color.WHITE);
                paint.setStrokeWidth(dp(4));
                for(int i:new int[]{-1,1})for(int j:new int[]{-1,1}){
                    canvas.drawLine(x+i*r,y+j*r,x+i*r*.74f,y+j*r,paint);
                    canvas.drawLine(x+i*r,y+j*r,x+i*r,y+j*r*.74f,paint);
                }
            }
        });
        status=new TextView(this);
        status.setTextColor(Color.WHITE);
        status.setGravity(Gravity.CENTER);
        status.setTextSize(17);
        status.setPadding(dp(18),dp(50),dp(18),dp(12));
        status.setText("Inquadra un codice QR o a barre");
        root.addView(status,new FrameLayout.LayoutParams(-1,-2,Gravity.TOP));
        Button close=new Button(this);
        close.setText("Chiudi");
        close.setOnClickListener(v->finish());
        FrameLayout.LayoutParams bottom=new FrameLayout.LayoutParams(-2,-2,Gravity.BOTTOM|Gravity.CENTER_HORIZONTAL);
        bottom.bottomMargin=dp(56);
        root.addView(close,bottom);
        setContentView(root);
        if(!granted())requestPermissions(new String[]{android.Manifest.permission.CAMERA},1);
    }
    private boolean granted(){return checkSelfPermission(android.Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED;}
    public void onRequestPermissionsResult(int code,String[] names,int[] values){
        super.onRequestPermissionsResult(code,names,values);
        if(granted())startCamera();
        else status.setText("Fotocamera non autorizzata. Chiudi e scegli un’immagine.");
    }
    public void surfaceCreated(SurfaceHolder holder){ready=true;startCamera();}
    public void surfaceChanged(SurfaceHolder holder,int format,int w,int h){}
    public void surfaceDestroyed(SurfaceHolder holder){ready=false;stopCamera();}
    protected void onResume(){super.onResume();visible=true;startCamera();}
    protected void onPause(){visible=false;stopCamera();super.onPause();}
    protected void onDestroy(){worker.shutdownNow();super.onDestroy();}
    private void stopCamera(){
        Camera old=camera;
        camera=null;
        if(old!=null){
            try{old.setPreviewCallback(null);old.stopPreview();}catch(RuntimeException ignored){}
            old.release();
        }
    }
    private void startCamera(){
        if(!visible||!ready||camera!=null||!granted()||showing||isFinishing())return;
        try{
            int id=0;
            Camera.CameraInfo info=new Camera.CameraInfo();
            for(;id<Camera.getNumberOfCameras();id++){
                Camera.getCameraInfo(id,info);
                if(info.facing==Camera.CameraInfo.CAMERA_FACING_BACK)break;
            }
            camera=Camera.open(id);
            int angle=(info.orientation+360-90*getWindowManager().getDefaultDisplay().getRotation())%360;
            camera.setDisplayOrientation(angle);
            Camera.Parameters params=camera.getParameters();
            params.setPreviewFormat(ImageFormat.NV21);
            if(params.getSupportedFocusModes().contains(Camera.Parameters.FOCUS_MODE_CONTINUOUS_PICTURE))
                params.setFocusMode(Camera.Parameters.FOCUS_MODE_CONTINUOUS_PICTURE);
            Camera.Size size=params.getPreviewSize();
            for(Camera.Size option:params.getSupportedPreviewSizes())
                if(Math.abs(option.width-1280)<Math.abs(size.width-1280))size=option;
            params.setPreviewSize(size.width,size.height);
            camera.setParameters(params);
            int w=size.width,h=size.height;
            int pw=angle%180==0?w:h,ph=angle%180==0?h:w;
            float scale=Math.max((float)getResources().getDisplayMetrics().widthPixels/pw,
                (float)getResources().getDisplayMetrics().heightPixels/ph);
            surface.setLayoutParams(new FrameLayout.LayoutParams(Math.round(pw*scale),Math.round(ph*scale),Gravity.CENTER));
            camera.setPreviewDisplay(surface.getHolder());
            camera.setPreviewCallback((bytes,source)->{
                if(bytes==null||source!=camera||!busy.compareAndSet(false,true))return;
                byte[] frame=java.util.Arrays.copyOf(bytes,w*h);
                worker.execute(()->{
                    try{
                        for(int turn=0;turn<2;turn++){
                            int width=turn==0?w:h,height=turn==0?h:w;
                            if(turn==1){
                                byte[] rotated=new byte[w*h];
                                for(int y=0;y<h;y++)for(int x=0;x<w;x++)rotated[x*h+h-y-1]=frame[y*w+x];
                                System.arraycopy(rotated,0,frame,0,w*h);
                            }
                            try{
                                PlanarYUVLuminanceSource luminance=new PlanarYUVLuminanceSource(frame,width,height,0,0,width,height,false);
                                MultiFormatReader reader=new MultiFormatReader();
                                com.google.zxing.Result result;
                                try{
                                    result=reader.decode(new BinaryBitmap(new HybridBinarizer(luminance)));
                                }catch(com.google.zxing.NotFoundException missing){
                                    result=reader.decode(new BinaryBitmap(new HybridBinarizer(luminance.invert())));
                                }
                                String text=result.getText();
                                runOnUiThread(()->{
                                    if(camera!=source||!visible||isFinishing()||showing)return;
                                    status.performHapticFeedback(android.view.HapticFeedbackConstants.VIRTUAL_KEY);
                                    showing=true;
                                    stopCamera();
                                    new AlertDialog.Builder(this).setTitle("Codice letto").setMessage(text)
                                        .setPositiveButton("Chiudi",(d,i)->finish())
                                        .setNegativeButton("Scansiona ancora",null)
                                        .setOnDismissListener(d->{showing=false;startCamera();}).show();
                                });
                                break;
                            }catch(Exception unreadable){ /* try the other orientation */ }
                        }
                    }finally{surface.postDelayed(()->busy.set(false),160);}
                });
            });
            camera.startPreview();
        }catch(Exception error){
            stopCamera();
            status.setText("Fotocamera non disponibile. Chiudi e scegli un’immagine.");
        }
    }
}
