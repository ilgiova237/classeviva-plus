"""On an isolated emulator only. All HTTPS responses are local fixtures."""
import os
import time
import android as ui

assert os.environ.get("GITHUB_ACTIONS")=="true"
assert ui.adb("get-serialno").startswith(b"emulator-")
ui.width,ui.height=720,1520
package="it.classevivaplus.demo"
find=ui.find_label
time.sleep(10)
ui.start()
time.sleep(9)
find("SPID o CIE nel registro",True)
find("Mantieni",True)
find("Continua con SPID o CIE", True,scroll=True)
find("Provider simulato")
import xml.etree.ElementTree as ET
def check_disabled():
    screen=ET.fromstring(ui.adb("exec-out","cat","/sdcard/window.xml"))
    assert any(n.get("text")=="Apri il mio registro" and n.get("enabled")=="false" for n in screen.iter("node"))
check_disabled()
find("Provider simulato",True)
find("provider.invalid")
import xml.etree.ElementTree as ET
screen=ET.fromstring(ui.adb("exec-out","cat","/sdcard/window.xml"))
assert any(n.get("text")=="Apri il mio registro" and n.get("enabled")=="false" for n in screen.iter("node"))
find("Conferma prova",True)
find("Profilo selezionato")
find("Apri il mio registro",True)
find("Geografia")
print("Register loaded after external identity return",flush=True)
ui.adb("shell","am","force-stop",package)
ui.start()
time.sleep(9)
find("Geografia")
find("Extra",True)
find("Esci e rimuovi",True,scroll=True)
find("SPID o CIE nel registro")
ui.adb("shell","am","force-stop",package)
ui.start()
time.sleep(8)
find("SPID o CIE nel registro")
print("Saved session restored, logout removed auto-resume",flush=True)
find("SPID o CIE nel registro",True)
find("Continua con SPID o CIE", True,scroll=True)
find("Rientro errato",True)
find("Rientro da CieID non completato")
find("Rientro valido",True)
find("Profilo selezionato")
find("Apri il mio registro",True)
find("Geografia")
print("Checked CieID intent, rejected unrelated return domain and accepted simulated portal return",flush=True)
ui.adb("shell","am","force-stop",package)
ui.start()
time.sleep(8)
find("SPID o CIE nel registro")
print("No automatic resume without opt-in",flush=True)
