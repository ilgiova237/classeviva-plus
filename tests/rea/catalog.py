"""Cross-check UI references and bundled icon codepoints against a local REA catalog."""
from pathlib import Path
import hashlib
import re
import sqlite3
import sys
import zipfile

catalog, package = map(Path, sys.argv[1:])
db = sqlite3.connect(catalog.resolve().as_uri() + "?mode=ro", uri=True)
refs = {Path(row[0]).stem for row in db.execute("SELECT normalized FROM dart WHERE normalized LIKE '%.dart'")}
names = re.findall(r"^\| `(\w+)` \|", Path("docs/rea/checklist-rea.md").read_text(encoding="utf-8"), re.M)
assert len(names) == len(set(names)) == 268 and set(names) <= refs
glyphs = {(Path(path).name, point) for path, point in db.execute("SELECT path, codepoint FROM glyphs WHERE glyph>0")}
fonts = {"c":"cvv_icons.ttf","g":"gs_icons.ttf","f":"font_awesome_regular.otf","s":"font_awesome_solid.otf"}
with zipfile.ZipFile(package) as apk:
    js = apk.read("assets/js/components.js" if "assets/js/components.js" in apk.namelist() else "assets/components.js").decode().split("function schoolIcon")[0]
    icons = re.findall(r'([\w-]+)"?: "([cfgs])([a-f0-9]+)"', js)
    assert len(icons) > 50
    for name, prefix, code in icons:
        if name == "dashboard":
            continue  # dedicated SVG
        font = fonts[prefix]
        point = "U+" + (("e9" if len(code)==2 else "") + code).upper()
        assert (font,point) in glyphs, (name,font,point)
        assert apk.getinfo(("assets/fonts/" if "assets/fonts/"+font in apk.namelist() else "assets/")+font).file_size > 0
    hashes={row[0] for row in db.execute("SELECT sha256 FROM files WHERE path LIKE '%.ttf' OR path LIKE '%.otf'")}
    packaged=[p for p in apk.namelist() if p.startswith("assets/") and p.endswith((".ttf",".otf"))]
    assert len(packaged)==25
    for p in packaged:
        assert hashlib.sha256(apk.read(p)).hexdigest() in hashes, p
    print(len(packaged),"font files matched by SHA-256.")
    for path in apk.namelist():
        if re.fullmatch(r"classes\d*\.dex", path):
            data = apk.read(path)
            assert b"FixtureViewer" not in data and b"demoFixture" not in data and b"DEMO960" not in data
            assert b"provider.invalid" not in data and b"Provider simulato" not in data
            assert b"web.spaggiari.eu.invalid" not in data and b"Rientro errato" not in data
print("REA 7402",len(names),"checklist entries in catalog,",len(icons)-1,"glyph assignments. No emulator fixture in DEX.")
