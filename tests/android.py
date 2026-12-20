"""Smoke test on a fresh Android emulator with the offline demo."""
import subprocess
import time
from pathlib import Path
import xml.etree.ElementTree as ET
import re

def adb(*args):
    return subprocess.check_output(["adb", *args], timeout=30)

def snapshot(name):
    Path(f"android-{name}.png").write_bytes(adb("exec-out", "screencap", "-p"))

def find(label):
    for _ in range(5):
        time.sleep(1)
        adb("shell", "uiautomator", "dump", "/sdcard/window.xml")
        tree = ET.fromstring(adb("exec-out", "cat", "/sdcard/window.xml"))
        labels = []
        for n in tree.iter("node"):
            text = n.get("text") or n.get("content-desc", "")
            if text:
                labels.append(text)
            if text.strip().lower() == label.lower():
                return list(map(int, re.findall(r"\d+", n.get("bounds"))))
    raise AssertionError((label, labels[:40]))

def tap(label):
    x,y,r,b=find(label)
    adb("shell", "input", "tap", str((x+r)//2), str((y+b)//2))

adb("shell","am","start","-W","-n","it.classevivaplus.demo/.MainActivity")
time.sleep(5)
snapshot("oggi")
tap("Registro")
time.sleep(1)
snapshot("registro")
tap("Personalizza il registro")
time.sleep(1)
snapshot("personalizza")
find("Medie per materia")
adb("shell","input","keyevent","4")
find("Registro")
print("Navigazione Android verificata.")
