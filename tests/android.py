"""Exercise the actual WebView on a fresh Android emulator."""
from pathlib import Path
import struct
import subprocess
import time

def adb(*args):
    return subprocess.check_output(["adb", *args], timeout=45)

def screen(name):
    focus = [line for line in adb("shell","dumpsys","window","windows").decode(errors="replace").splitlines() if "mCurrentFocus" in line or "mFocusedWindow" in line]
    print("Focus", focus, flush=True)
    if any("launcher" in line.lower() and "anr" in line.lower() for line in focus):
        adb("shell", "am", "force-stop", "com.google.android.apps.nexuslauncher")
        time.sleep(3)
    data = adb("exec-out", "screencap", "-p")
    Path("android-"+name+".png").write_bytes(data)
    print(name,len(data),flush=True)
    return data

def wait_for_content(name):
    for _ in range(15):
        time.sleep(3)
        data = screen(name)
        if len(data)>45000:
            time.sleep(4)
            return screen(name)
    raise AssertionError("WebView did not render "+name)

def tap(x,y):
    adb("shell","input","tap",str(round(x*width)),str(round(y*height)))
    time.sleep(3)

try:
    time.sleep(12)
    adb("shell","am","force-stop","com.google.android.apps.nexuslauncher")
    adb("shell","am","start","-W","-n","it.classevivaplus.demo/.MainActivity")
    first = wait_for_content("oggi")
    width,height=struct.unpack(">II",first[16:24])
    tap(.50,.91)
    registry=wait_for_content("registro")
    tap(.91,.102)
    edit=wait_for_content("personalizza")
    adb("shell","input","keyevent","4")
    after=wait_for_content("indietro")
    assert len({first,registry,edit})==3 and after!=edit
finally:
    logs=adb("logcat","-d","-t","2400").decode(errors="replace").splitlines()
    for line in [row for row in logs if any(x in row for x in ["chromium","AndroidRuntime","WebViewFactory","it.classevivaplus.demo/.MainActivity"])][-24:]:
        print(line[:380])

