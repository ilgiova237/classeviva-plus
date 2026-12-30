package it.classevivaplus.demo;

import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.*;
import android.view.View;
import android.view.animation.LinearInterpolator;

// Neutral dashboard placeholders while the saved session is being checked.
final class DashboardLoading extends View {
    private final Paint card=new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint line=new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Matrix transform=new Matrix();
    private final ValueAnimator sweep=ValueAnimator.ofFloat(0f,1f);
    private final float unit;
    private final boolean dark;

    DashboardLoading(Context context,boolean dark){
        super(context);
        this.dark=dark;
        unit=getResources().getDisplayMetrics().density;
        card.setColor(dark?0xff1e1e1e:0xfffafafa);
        line.setColor(dark?0xff353535:0xffe8e8e8);
        sweep.setDuration(1450);
        sweep.setRepeatCount(ValueAnimator.INFINITE);
        sweep.setInterpolator(new LinearInterpolator());
        sweep.addUpdateListener(a->invalidate());
        setContentDescription("Preparazione del registro");
        setFocusable(true);
        setAccessibilityLiveRegion(ACCESSIBILITY_LIVE_REGION_POLITE);
    }
    @Override protected void onSizeChanged(int width,int height,int oldWidth,int oldHeight){
        if(width==0)return;
        int base=line.getColor();
        line.setShader(new LinearGradient(0,0,width/unit,0,
            new int[]{base,dark?0xff555555:0xfff6f6f6,base},null,Shader.TileMode.CLAMP));
    }
    @Override protected void onAttachedToWindow(){
        super.onAttachedToWindow();
        updateSweep();
    }
    @Override protected void onWindowVisibilityChanged(int visibility){
        super.onWindowVisibilityChanged(visibility);
        if(sweep==null||!isAttachedToWindow())return;
        updateSweep();
    }
    @Override public void onVisibilityAggregated(boolean visible){
        super.onVisibilityAggregated(visible);
        if(sweep==null)return;
        if(visible)updateSweep();else sweep.cancel();
    }
    private void updateSweep(){
        if(!isShown()||getWindowVisibility()!=VISIBLE||!ValueAnimator.areAnimatorsEnabled())sweep.cancel();
        else if(!sweep.isStarted())sweep.start();
    }
    @Override protected void onDetachedFromWindow(){
        sweep.cancel();
        super.onDetachedFromWindow();
    }
    @Override protected void onDraw(Canvas canvas){
        float width=getWidth()/unit;
        canvas.scale(unit,unit);
        transform.setTranslate(width*(2*sweep.getAnimatedFraction()-1),0);
        if(line.getShader()!=null)line.getShader().setLocalMatrix(transform);
        for(int i=0;i<7;i++)canvas.drawCircle(15+(width-30)*(i+.5f)/7,31,16,line);
        for(int y=70;y<getHeight()/unit;y+=119){
            canvas.drawRoundRect(16,y,width*.34f,y+11,6,6,line);
            canvas.drawRoundRect(15,y+24,width-15,y+99,12,12,card);
            canvas.drawCircle(49,y+61,18,line);
            canvas.drawRoundRect(82,y+45,width*.74f,y+56,6,6,line);
            canvas.drawRoundRect(82,y+68,width*.58f,y+77,5,5,line);
        }
    }
}
