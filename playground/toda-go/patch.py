"""Points a copy of TODA-GO at the demo's stand-ins (demo.dart). Run by build.sh."""
import pathlib
import re
import sys

app = pathlib.Path(sys.argv[1])
IMPORT = "import 'package:toda_go/demo/demo.dart';\n"
swaps = {
    "FirebaseAuth.instance": "demoAuth",
    "FirebaseFirestore.instance": "demoDb",
    "Geolocator.": "DemoGeo.",
    "FirebaseMessaging.instance.deleteToken()": "Future<void>.value()",
}
for path in (app / "lib").rglob("*.dart"):
    if "demo" in path.parts:
        continue
    text = old = path.read_text()
    for a, b in swaps.items():
        text = text.replace(a, b)
    # OpenStreetMap instead of the app's own map account, with the credit it asks for.
    text = re.sub(r"'https://api\.maptiler\.com/[^']*'", "'https://tile.openstreetmap.org/{z}/{x}/{y}.png'", text)
    text = re.sub(r"\n\s*static const String _mapTilerKey = [^;]*;", "", text)
    text = text.replace("maxNativeZoom: 22", "maxNativeZoom: 19")
    text = re.sub(
        r"(tileProvider: NetworkTileProvider\(\),\s*maxNativeZoom: 19,\s*\),)",
        r"\1 const SimpleAttributionWidget(source: Text('OpenStreetMap contributors'), alignment: Alignment.topLeft),",
        text,
    )
    if re.search(r"\bprint\(", text):
        text = re.sub(r"(?<!\w)print\(", "debugPrint(", text)
        if "package:flutter/" not in text:
            text = "import 'package:flutter/foundation.dart';\n" + text
    text = re.sub(r"import '[^']*/(push_)?notification_service\.dart';\n", IMPORT, text)
    if path.name == "main.dart":
        text = re.sub(r"await Firebase\.initializeApp\([\s\S]*?\);", "await startDemo();", text)
        text = text.replace("if (kDebugMode) {", "if (false) {", 1)
        text = text.replace("MaterialApp(\n", "MaterialApp(scaffoldMessengerKey: scaffoldMessenger,\n")
    if text != old and IMPORT not in text:
        text = IMPORT + text
    if text.count(IMPORT) > 1:
        text = IMPORT + text.replace(IMPORT, "")
    path.write_text(text)
for name in ["services/notification_service.dart", "services/push_notification_service.dart", "app/bootstrap.dart", "app/toda_go_app.dart", "services/firebase_service.dart"]:
    (app / "lib" / name).unlink(missing_ok=True)
spec = app / "pubspec.yaml"
text = spec.read_text()
if "fake_cloud_firestore" not in text:
    spec.write_text(text.replace("dependencies:\n  flutter:\n", "dependencies:\n  fake_cloud_firestore: ^3.1.0\n  firebase_auth_mocks: ^0.14.1\n  flutter:\n", 1))
