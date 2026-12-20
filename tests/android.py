"""Exercise the actual WebView on a fresh Android emulator."""
from pathlib import Path
import struct
import subprocess
import time

def adb(*args):
    return subprocess.check_output(["adb", *args], timeout=55)

def start():
    print(adb("shell","am","start","-W","-n","it.classevivaplus.demo/.MainActivity"),flush=True)

def capture(name):
    data = adb("exec-out", "screencap", "-p")
    Path("android-"+name+".png").write_bytes(data)
    return data

def wait_for_content(name):
    for attempt in range(10):
        time.sleep(3)
        info = adb("shell","dumpsys","window").decode(errors="replace")
        focus = " ".join(line for line in info.splitlines() if "mCurrentFocus=" in line)
        print(name,focus,flush=True)
        if "Application Not Responding:" in focus and any(pkg in focus for pkg in ("com.google.android.apps.nexuslauncher","com.android.systemui","com.android.launcher3")):
            adb("shell","input","tap","230","850")
            continue
        if "it.classevivaplus.demo" not in focus:
            if name=="oggi" and attempt%2==1:
                start()
            continue
        raw=adb("exec-out","screencap")
        w,h=struct.unpack_from("<II",raw)
        # Sample across the red toolbar, below the system status bar.
        offset=len(raw)-w*h*4
        if offset<0: continue
        reds=0
        for x in range(w//10,w*9//10,12):
            i=offset+4*(w*(h*9//100)+x)
            r,g,b=raw[i:i+3]
            reds+=r>125 and g<65 and b<65
        if reds>w/40:
            time.sleep(2)
            return capture(name)
    capture(name)
    raise AssertionError("Expected app in foreground with toolbar: "+name)

def tap(x,y):
    adb("shell","input","tap",str(round(x*width)),str(round(y*height)))
    time.sleep(2)

try:
    time.sleep(12)
    start()
    time.sleep(10)
    first = wait_for_content("oggi")
    width,height=struct.unpack(">II",first[16:24])
    tap(.50,.91)
    registry=wait_for_content("registro")
    tap(.91,.102)
    edit=wait_for_content("personalizza")
    adb("shell","input","keyevent","4")
    after=wait_for_content("indietro")
    assert len({first,registry,edit})==3 and after!=edit
    tap(.86,.91)
    menu=wait_for_content("menu")
    tap(.15,.255)
    meal=wait_for_content("mensa")
    assert menu!=meal and menu!=after
finally:
    logs=adb("logcat","-d","-t","2400").decode(errors="replace").splitlines()
    for line in [row for row in logs if any(x in row for x in ["chromium","AndroidRuntime","WebViewFactory","it.classevivaplus.demo/.MainActivity"])][-24:]:
        print(line[:380])


