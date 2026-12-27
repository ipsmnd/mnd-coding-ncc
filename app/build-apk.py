"""Rebuild the MND CODE Android APK from the React build.

Takes the Capacitor shell APK (app/MND-CODE-debug.apk), replaces the bundled
website in assets/public/ with the React production build in dist/, then
zipaligns and signs the result with app/mnd-debug.keystore (created on first run).

Usage:  npm run build          (creates dist/)
        python app/build-apk.py
Needs:  Java (keytool) on PATH. Uses the Android SDK build-tools if installed
        (ANDROID_HOME, ANDROID_SDK_ROOT or the default SDK folder); otherwise, on
        Windows, build-tools r36 are downloaded once (~58 MB, SHA-1 verified)
        into %LOCALAPPDATA%/mnd-apk-tools.
"""
import hashlib, os, shutil, subprocess, sys, urllib.request, zipfile
from pathlib import Path

APP = Path(__file__).resolve().parent
SITE = APP.parent / "dist"   # output of `npm run build`
BASE_APK = APP / "MND-CODE-debug.apk"
OUT_APK = APP / "MND-CODE-debug-v2.apk"
KEYSTORE = APP / "mnd-debug.keystore"
KS_PASS, KEY_ALIAS = "android", "mnddebug"

TOOLS = Path(os.environ.get("LOCALAPPDATA", Path.home())) / "mnd-apk-tools"
BT_URL = "https://dl.google.com/android/repository/build-tools_r36_windows.zip"
BT_SHA1 = "f16ccffd34de8790dede813a6c7d8e2c11a27b50"

# PDFs are left out (the WebView can't open them), and so is the APK download itself
KEEP_FROM_BASE = {"assets/public/cordova.js", "assets/public/cordova_plugins.js"}


WIN = os.name == "nt"
EXE, BAT = (".exe", ".bat") if WIN else ("", "")


def sdk_build_tools():
    """Newest build-tools folder from an installed Android SDK, if any."""
    roots = [os.environ.get("ANDROID_HOME"), os.environ.get("ANDROID_SDK_ROOT"),
             Path.home() / "Library/Android/sdk", Path.home() / "Android/Sdk",
             Path(os.environ.get("LOCALAPPDATA", Path.home())) / "Android/Sdk"]
    for root in filter(None, roots):
        bt_root = Path(root) / "build-tools"
        if bt_root.is_dir():
            found = sorted((d for d in bt_root.iterdir() if (d / ("zipalign" + EXE)).exists()),
                           key=lambda d: [int(x) if x.isdigit() else 0 for x in d.name.replace("-", ".").split(".")])
            if found:
                return found[-1]
    return None


def build_tools():
    sdk = sdk_build_tools()
    if sdk:
        print("Using Android build-tools in", sdk)
        return sdk
    bt = TOOLS / "android-16"
    if (bt / "zipalign.exe").exists():
        return bt
    if not WIN:
        sys.exit("Android build-tools not found. Install them with Android Studio (SDK Manager) or set ANDROID_HOME.")
    TOOLS.mkdir(parents=True, exist_ok=True)
    zpath = TOOLS / "build-tools.zip"
    print("Downloading Android build-tools r36 ...")
    urllib.request.urlretrieve(BT_URL, zpath)
    if hashlib.sha1(zpath.read_bytes()).hexdigest() != BT_SHA1:
        zpath.unlink()
        sys.exit("build-tools download failed its SHA-1 check")
    with zipfile.ZipFile(zpath) as z:
        z.extractall(TOOLS)
    zpath.unlink()
    return bt


def site_files():
    if not (SITE / "index.html").exists():
        sys.exit("dist/ not found. Run `npm run build` first, then run this script again.")
    return sorted(p for p in SITE.rglob("*") if p.is_file() and p.suffix.lower() not in (".pdf", ".apk"))


def repack(unsigned):
    with zipfile.ZipFile(BASE_APK) as src, zipfile.ZipFile(unsigned, "w") as dst:
        for info in src.infolist():
            name = info.filename
            if name.startswith("META-INF/") and name.rsplit(".", 1)[-1] in ("SF", "RSA", "EC", "DSA", "MF"):
                continue  # old signature
            if name.startswith("assets/public/") and name not in KEEP_FROM_BASE:
                continue  # old website
            dst.writestr(info, src.read(name))  # keeps each entry's original compression
        for f in site_files():
            arc = "assets/public/" + f.relative_to(SITE).as_posix()
            dst.write(f, arc, compress_type=zipfile.ZIP_DEFLATED)
            print("  +", arc)


def ensure_keystore():
    if KEYSTORE.exists():
        return
    subprocess.run(["keytool", "-genkeypair", "-keystore", str(KEYSTORE), "-storepass", KS_PASS, "-keypass", KS_PASS,
                    "-alias", KEY_ALIAS, "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000",
                    "-dname", "CN=MND CODE Debug, O=MND CODE, C=IN"], check=True)


def main():
    bt = build_tools()
    ensure_keystore()
    unsigned, aligned = APP / "_unsigned.apk", APP / "_aligned.apk"
    try:
        repack(unsigned)
        subprocess.run([str(bt / ("zipalign" + EXE)), "-f", "-p", "4", str(unsigned), str(aligned)], check=True)
        subprocess.run([str(bt / ("apksigner" + BAT)), "sign", "--ks", str(KEYSTORE), "--ks-pass", "pass:" + KS_PASS,
                        "--ks-key-alias", KEY_ALIAS, "--v4-signing-enabled", "false", "--out", str(OUT_APK), str(aligned)], check=True)
        subprocess.run([str(bt / ("apksigner" + BAT)), "verify", "--verbose", str(OUT_APK)], check=True)
    finally:
        for f in (unsigned, aligned):
            f.unlink(missing_ok=True)
    print(f"\nBuilt {OUT_APK} ({OUT_APK.stat().st_size / 1e6:.1f} MB)")


if __name__ == "__main__":
    main()
