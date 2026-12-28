"""Only for the disposable CI emulator. Both packages use a simulated portal."""
import os
import time
import android as ui

assert os.environ.get("GITHUB_ACTIONS") == "true"
assert ui.adb("get-serialno").startswith(b"emulator-")
ui.width, ui.height = 720, 1520
package = "it.classevivaplus.demo"
assert b"Success" in ui.adb("install", os.path.join(os.environ["RUNNER_TEMP"], "previous.apk"))
assert b"versionName=0.9.72" in ui.adb("shell","dumpsys","package",package)
ui.start()
time.sleep(10)
ui.find_label("Dati reali", True)
ui.find_label("Mantieni", True)
ui.find_label("Apri web.spaggiari.eu", True)
ui.find_label("Leggi dati", True)
ui.find_label("Test 0.9.72")
ui.find_label("Extra", True)
ui.find_label("Sincronizzazione", True,scroll=True)
ui.find_label("Salva copia offline", True)
ui.find_label("Categorie di avvisi", True)
ui.find_label("Circolari", True)
ui.find_label("Salva", True)
ui.find_label("3 / 4")
ui.adb("shell","input","keyevent","3")
time.sleep(3)
assert b"Success" in ui.adb("install","-r","app/build/outputs/apk/debug/app-debug.apk")
assert b"versionName=0.9.73" in ui.adb("shell","dumpsys","package",package)
ui.start()
time.sleep(12)
ui.find_label("Test 0.9.73")
ui.find_label("Extra", True)
ui.find_label("Sincronizzazione", True,scroll=True)
ui.find_label("Elimina copia offline")
ui.find_label("3 / 4")
ui.find_label("Ultima lettura per sezione",True,scroll=True)
ui.find_label("Valutazioni",scroll=True)
print("Verified section timestamps after upgrade")
print("Verified 0.9.72 to 0.9.73: simulated session, new data, offline setting, alert categories")


def restart_with(flag):
    ui.adb("shell","am","force-stop",package)
    ui.adb("shell","run-as",package,"mkdir","-p","files")
    ui.adb("shell","run-as",package,"touch","files/"+flag)
    ui.start()
    time.sleep(10)


def no_copy():
    assert b"register.v1" not in ui.adb("exec-out","run-as",package,"ls","no_backup")


restart_with("otherProfile")
ui.find_label("Chimica")
no_copy()
print("Verified profile change clears previous snapshot",flush=True)
ui.find_label("Extra", True)
ui.find_label("Sincronizzazione", True,scroll=True)
ui.find_label("Salva copia offline", True)
ui.find_label("Elimina copia offline")
restart_with("denied")
ui.find_label("Accesso negato")
no_copy()
ui.adb("shell","am","force-stop",package)
ui.start()
time.sleep(10)
ui.find_label("Scegli accesso ufficiale")
print("Verified denied access removes snapshot and stops auto-resume",flush=True)
