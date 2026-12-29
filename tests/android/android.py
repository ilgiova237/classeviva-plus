"""Exercise the actual WebView on a fresh Android emulator."""
from pathlib import Path
import struct
from io import BytesIO
from PIL import Image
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
        data=capture(name)
        img=Image.open(BytesIO(data)).convert("RGB")
        w,h=img.size
        def pixel(x,y):
            return img.getpixel((round(w*x),round(h*y)))
        # A system failure dialog dims the whole toolbar. Check the two
        # blue dialog buttons before tapping Wait on this disposable AVD.
        top=[pixel(i/100,.09) for i in range(10,90,2)]
        if sum(r>140 and g<70 and b<70 for r,g,b in top)>12:
            time.sleep(2)
            return capture(name)
        def blue(c):
            r,g,b=c
            return b>120 and b-r>60 and g>r
        if all(any(blue(img.getpixel((x,y))) for x in range(96,136) for y in range(center-22,center+22)) for center in (765,850)) and min(pixel(.76,.52))>190:
            print("System dialog over app",flush=True)
            adb("shell","input","tap","230","850")
            time.sleep(3)
            if name!="oggi":
                raise AssertionError("System dialog interrupted navigation")
    capture(name)
    raise AssertionError("Expected app in foreground with toolbar: "+name)

def tap(x,y):
    adb("shell","input","tap",str(round(x*width)),str(round(y*height)))
    time.sleep(2)

def find_label(label, click=False, scroll=False, exact=False):
    import xml.etree.ElementTree as ET
    import re
    tree = ET.Element("empty")
    for _ in range(6):
        time.sleep(1)
        try:
            output=adb("shell","uiautomator","dump","/sdcard/window.xml")
            if b"ERROR:" in output:
                continue
        except subprocess.CalledProcessError:
            time.sleep(2)
            continue
        tree = ET.fromstring(adb("exec-out","cat","/sdcard/window.xml"))
        for item in tree.iter("node"):
            if exact and label.casefold() not in (item.get("text","").casefold(),item.get("content-desc","").casefold()):
                continue
            if label.casefold() in (item.get("text","")+" "+item.get("content-desc","")).casefold() and item.get("enabled")=="true":
                if click:
                    x,y,r,b = map(int,re.findall(r"\d+",item.get("bounds")))
                    if scroll and (b <= y or (y+b)/2 > height*.84):
                        break
                    tap((x+r)/2/width,(y+b)/2/height)
                print("Verified",label,flush=True)
                return
        if scroll:
            adb("shell","input","swipe",str(width//2),str(int(height*.76)),str(width//2),str(int(height*.32)),"480")
    raise AssertionError("Missing "+label+" "+str([i.get("text") for i in tree.iter("node")][:25]))

def return_to_tabs():
    # A document sheet or the search panel can be above the current section.
    # Check for the root bar before each Back so we never leave the register.
    import xml.etree.ElementTree as ET
    for _ in range(4):
        time.sleep(2)
        result=adb("shell","uiautomator","dump","/sdcard/window.xml")
        if b"ERROR:" in result:
            continue
        tree=ET.fromstring(adb("exec-out","cat","/sdcard/window.xml"))
        labels={field.casefold() for node in tree.iter("node")
                for field in (node.get("text",""),node.get("content-desc",""))}
        if {"funzioni","extra"} <= labels:
            return
        adb("shell","input","keyevent","4")
    raise AssertionError("Navigation bar not restored")

if __name__ == "__main__":
    try:
        time.sleep(12)
        start()
        time.sleep(10)
        width,height=720,1520
        find_label("Scegli accesso ufficiale",True)
        find_label("App ufficiale")
        find_label("Portale web")
        find_label("Annulla",True)
        find_label("Esplora la demo",True,scroll=True)
        first = wait_for_content("oggi")
        width,height=struct.unpack(">II",first[16:24])
        tap(.39,.91)
        registry=wait_for_content("registro")
        tap(.91,.102)
        edit=wait_for_content("personalizza")
        adb("shell","input","keyevent","4")
        after=wait_for_content("indietro")
        assert len({first,registry,edit})==3 and after!=edit
        find_label("Extra",True)
        menu=wait_for_content("menu")
        find_label("Mensa",True,scroll=True)
        meal=wait_for_content("mensa")
        assert menu!=meal and menu!=after
        adb("shell","input","keyevent","4")
        find_label("Dati reali", True,scroll=True)
        find_label("Mantieni", True)
        find_label("Apri web.spaggiari.eu", True)
        find_label("Leggi dati", True)
        find_label("Geografia")
        find_label("Account",True,exact=True)
        find_label("Allegati · 1",True,scroll=True,exact=True)
        find_label("Prova.pdf",True)
        find_label("Scarica allegato")
        find_label("Annulla",True)
        find_label("Prova.pdf",True)
        find_label("SCARICA",True,exact=True)
        time.sleep(3)
        find_label("SAVE",True,exact=True)
        find_label("File salvato")
        assert b"Allegato dimostrativo" in adb("exec-out","cat","/sdcard/Download/Prova.pdf")
        find_label("Apri",True,exact=True)
        find_label("Documento di prova aperto",True)
        time.sleep(2)
        print("Verified saved document bytes in Android Downloads",flush=True)
        return_to_tabs()
        find_label("Dashboard", True)
        find_label("Personalizza Dashboard", True)
        # WebView exposes a combined list label as well as each arrow.
        find_label("Sposta giù Media del periodo", True, exact=True)
        find_label("Salva", exact=True)
        import xml.etree.ElementTree as ET
        tree = ET.fromstring(adb("exec-out","cat","/sdcard/window.xml"))
        arrows = [field for item in tree.iter("node")
                  for field in (item.get("text",""),item.get("content-desc",""))
                  if field.startswith("Sposta su ")]
        assert arrows[:2] == ["Sposta su Ultimi voti","Sposta su Media del periodo"], arrows
        find_label("Salva", True, exact=True)
        time.sleep(2)
        prefs = ET.fromstring(adb("exec-out","run-as","it.classevivaplus.demo","cat","shared_prefs/portal.xml"))
        actual = prefs.findtext("./string[@name='layoutOrder']")
        assert actual == "vmasel", ("Layout", actual)
        assert prefs.findtext("./string[@name='quickLinks']") == "012345"
        print("Verified dashboard order saved in the primary slot",flush=True)
        find_label("Agenda", True, scroll=True)
        find_label("Porta il quaderno")
        find_label("Cerca e filtra",True)
        find_label("Cerca su tre mesi",True)
        find_label("Agenda · 3 mesi")
        find_label("Chiudi",True,exact=True)
        return_to_tabs()
        find_label("Funzioni", True)
        find_label("Lezioni", True)
        find_label("Poesia")
        find_label("Poesia",True)
        find_label("Chiudi")
        return_to_tabs()
        find_label("Extra", True)
        find_label("Aggiorna", True)
        time.sleep(2)
        find_label("Sincronizzazione", True,scroll=True)
        find_label("Salva copia offline", True)
        find_label("Elimina copia offline")
        find_label("Categorie di avvisi", True)
        find_label("Circolari", True)
        find_label("Salva", True)
        find_label("3 / 4")
        raw=adb("exec-out","run-as","it.classevivaplus.demo","cat","no_backup/register.v1")
        assert len(raw)>28 and b"Geografia" not in raw
        adb("shell","am","force-stop","it.classevivaplus.demo")
        start()
        time.sleep(12)
        find_label("Geografia")
        adb("shell","pm","grant","it.classevivaplus.demo","android.permission.POST_NOTIFICATIONS")
        find_label("Extra", True)
        find_label("Sincronizzazione", True,scroll=True)
        find_label("3 / 4")
        print("Verified alert preferences after restart",flush=True)
        find_label("Attiva sincronizzazione", True)
        find_label("Disattiva sincronizzazione")
        find_label("Chiudi",True)
        time.sleep(3)
        print(adb("shell","cmd","jobscheduler","run","-f","it.classevivaplus.demo","70"),flush=True)
        for _ in range(20):
            time.sleep(2)
            notices=adb("shell","dumpsys","notification")
            if b"it.classevivaplus.demo" in notices and b"channel=registro" in notices:
                print("Verified background notification",flush=True)
                break
        else:
            print([line[:250] for line in notices.splitlines() if b"it.classevivaplus.demo" in line][:10])
            raise AssertionError("Missing background notification")
        adb("shell","run-as","it.classevivaplus.demo","mkdir","-p","files")
        adb("shell","run-as","it.classevivaplus.demo","touch","files/simulateOffline")
        adb("shell","am","force-stop","it.classevivaplus.demo")
        start()
        time.sleep(12)
        find_label("Offline ·")
        find_label("Matematica")
        find_label("Extra", True)
        adb("shell","input","swipe","340","1180","340","380","400")
        find_label("Esci e rimuovi", True,scroll=True)
        find_label("Dati reali", True,scroll=True)
        assert b"register.v1" not in adb("exec-out","run-as","it.classevivaplus.demo","ls","no_backup")
        find_label("Mantieni")
        find_label("Esci", True)
        find_label("Dati reali")
    finally:
        logs=adb("logcat","-d","-t","2400").decode(errors="replace").splitlines()
        for line in [row for row in logs if any(x in row for x in ["chromium","AndroidRuntime","WebViewFactory","it.classevivaplus.demo/.MainActivity"])][-24:]:
            print(line[:380])
