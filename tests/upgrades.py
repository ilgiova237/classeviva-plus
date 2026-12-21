"""Run only on the fresh, disposable Android CI emulator with mock builds."""
import os
import re
import time
from pathlib import Path
import android as ui

package = "it.classevivaplus.demo"
ui.width, ui.height = 720, 1520
codes = {"0.4.1":13, "0.5.0":14, "0.7.0":16, "0.7.1":17, "0.8.0":17, "0.9.0":18}
apk_dir = Path(os.environ["RUNNER_TEMP"])


def install(version, update=False):
    if update:
        # Normal switch out of the app to the installer, with no logout.
        ui.adb("shell", "input", "keyevent", "3")
        time.sleep(3)
    args = ["install", "-r"] if update else ["install"]
    assert b"Success" in ui.adb(*args, str(apk_dir / (version + ".apk")))
    info = ui.adb("shell", "dumpsys", "package", package).decode()
    assert "versionName=" + version in info
    assert re.search(r"versionCode=" + str(codes[version]) + r"\b", info)
    print("Installed", version, "upgrade" if update else "fresh", flush=True)
    ui.start()
    time.sleep(12)


def enter(version, keep=True):
    install(version)
    ui.wait_for_content("start-" + version)
    ui.tap(.86, .91)
    ui.find_label("Dati reali", True)
    if keep:
        ui.find_label("Mantieni", True)
    ui.find_label("Apri web.spaggiari.eu", True)
    ui.find_label("Leggi dati", True)
    check_profile(version)


def check_profile(version):
    ui.find_label("Profilo prova")
    # Unique to each build, so stale offline data cannot satisfy this check.
    ui.find_label("Test " + version)
    print("Verified session", version, flush=True)


def no_resume():
    ui.wait_for_content("demo")
    ui.tap(.86, .91)
    ui.find_label("Dati reali", True)
    ui.find_label("Mantieni")
    print("Verified no automatic login", flush=True)


assert os.environ.get("GITHUB_ACTIONS") == "true" and ui.adb("get-serialno").startswith(b"emulator-")
# Separate emulator scenarios. No uninstall or data reset within an upgrade chain.
enter("0.4.1")
for target in ["0.5.0", "0.7.0", "0.8.0", "0.9.0"]:
    install(target, update=True)
    check_profile(target)
ui.find_label("Menu", True)
ui.find_label("Apri profilo 2", True)
ui.find_label("Mantieni", True)
ui.find_label("Apri web.spaggiari.eu", True)
ui.find_label("Leggi dati", True)
ui.find_label("Secondo simulato")
ui.find_label("Scienze")
ui.find_label("Menu", True)
ui.find_label("Sincronizzazione", True)
ui.find_label("Salva copia offline", True)
ui.find_label("Elimina copia offline")
files=ui.adb("exec-out","run-as",package,"ls","no_backup").splitlines()
assert b"register.v1.second" in files and b"register.v1" not in files
ui.find_label("Chiudi",True)
ui.find_label("Apri profilo 2", True)
ui.find_label("Secondo simulato")
ui.find_label("Menu", True)
ui.find_label("Esci e rimuovi", True)
time.sleep(3)
assert b"register.v1.second" not in ui.adb("exec-out","run-as",package,"ls","no_backup")
ui.adb("shell","am","force-stop",package)
ui.start()
time.sleep(12)
check_profile("0.9.0")
print("Verified independent profile logout",flush=True)
ui.find_label("Menu", True)
ui.find_label("Esci e rimuovi", True)
time.sleep(3)
ui.adb("shell", "am", "force-stop", package)
ui.start()
time.sleep(10)
no_resume()

ui.adb("uninstall", package)
enter("0.7.0")
install("0.7.1", update=True)
check_profile("0.7.1")
ui.adb("shell", "run-as", package, "mkdir", "-p", "files")
ui.adb("shell", "run-as", package, "touch", "files/expired")
ui.adb("shell", "am", "force-stop", package)
ui.start()
time.sleep(12)
ui.find_label("Completa l’accesso")
print("Verified expired session requires login", flush=True)

ui.adb("uninstall", package)
enter("0.7.0", keep=False)
install("0.7.1", update=True)
no_resume()
