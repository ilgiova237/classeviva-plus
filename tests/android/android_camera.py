"""Isolated checks for optional device controls, on a fresh CI emulator."""
import os
import time
import android as ui

assert os.environ.get("GITHUB_ACTIONS")=="true"
assert ui.adb("get-serialno").startswith(b"emulator-")
ui.width,ui.height=720,1520
adb,find_label=ui.adb,ui.find_label
time.sleep(12)
ui.start()
time.sleep(10)
find_label("Esplora la demo",True,scroll=True)
ui.wait_for_content("oggi")
find_label("Extra",True)
ui.wait_for_content("menu")
adb("shell","pm","grant","it.classevivaplus.demo","android.permission.CAMERA")
find_label("Badge",True,scroll=True)
find_label("Lettore QR",True,scroll=True)
find_label("Scansione dal vivo",True,scroll=True)
adb("shell","settings","put","system","accelerometer_rotation","0")
adb("shell","settings","put","system","user_rotation","1")
time.sleep(3)
find_label("Chiudi")
adb("shell","am","start","-W","-a","android.settings.SETTINGS")
time.sleep(3)
adb("shell","settings","put","system","user_rotation","0")
adb("shell","input","keyevent","4")
time.sleep(4)
find_label("Chiudi",True)
find_label("Scansione dal vivo")
# Exercise the system picker with an image generated only for this AVD.
from PIL import Image
from pathlib import Path
image=Path(os.environ["RUNNER_TEMP"])/"Prova971.png"
Image.new("RGB",(240,180),"red").save(image)
import subprocess
adb("shell","content","insert","--uri","content://media/external/images/media",
        "--bind","_display_name:s:Prova971.png","--bind","mime_type:s:image/png",
        "--bind","relative_path:s:Pictures/","--bind","is_pending:i:0")
import re
items=adb("shell","content","query","--uri","content://media/external/images/media","--projection","_id:_display_name").decode()
match=re.search(r"_id=(\d+), _display_name=Prova971.png",items)
assert match,items
uri="content://media/external/images/media/"+match.group(1)
subprocess.run(["adb","exec-in","content","write","--uri",uri],input=image.read_bytes(),check=True)
adb("shell","content","update","--uri",uri,"--bind","is_pending:i:0")
print(adb("shell","content","query","--uri",uri,"--projection","_display_name:_size"))
adb("push",str(image),"/sdcard/Download/Prova971.png")
time.sleep(3)
find_label("Scegli immagine",True,scroll=True)
time.sleep(3)
# The grid may hide filenames. Locate only our solid red test thumbnail.
from io import BytesIO
def select_image():
    adb("shell","input","tap","52","92")
    time.sleep(2)
    find_label("Downloads",True)
    time.sleep(3)
    for _ in range(8):
        img=Image.open(BytesIO(adb("exec-out","screencap","-p"))).convert("RGB")
        for y in range(180,img.height-35,12):
            for x in range(35,img.width-35,12):
                if all(r>180 and g<70 and b<70 for dx in (-28,0,28) for dy in (-20,0,20)
                       for r,g,b in [img.getpixel((x+dx,y+dy))]):
                    adb("shell","input","tap",str(x),str(y))
                    return
        time.sleep(1)
    ui.capture("picker")
    find_label("Prova971",True)
select_image()
find_label("Immagine selezionata")
find_label("Chiudi",True)
print("Verified Android image picker and preview",flush=True)
adb("shell","input","keyevent","4")
find_label("Lettore QR")
adb("shell","input","keyevent","4")
find_label("Mensa")
package="it.classevivaplus.demo"
adb("shell","am","force-stop",package)
adb("shell","pm","revoke",package,"android.permission.POST_NOTIFICATIONS")
adb("shell","am","start","-W","-n",package+"/.MainActivity","--ez","demoFixture","true")
find_label("Notifiche disattivate")
find_label("Chiudi",True)
find_label("Codice · QR_CODE")
find_label("DEMO960")
find_label("Immagine selezionata")
find_label("Chiudi",True)
