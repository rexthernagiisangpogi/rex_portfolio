#!/bin/bash
# Builds TODA-GO for the web from the app's own source, into public/apps/toda-go.
#   TODA_SRC=~/Downloads/TODA-GO-main bash build.sh      (needs Flutter 3.35 on the PATH)
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
src="${TODA_SRC:-$HOME/Downloads/TODA-GO-main}"
out="$here/../../public/apps/toda-go"
app="${TODA_BUILD_DIR:-$here/.app}"

mkdir -p "$app"
# Only the app itself: users.json, the server functions and the native projects stay behind.
rsync -a --delete "$src/lib" "$src/assets" "$app/"
cp "$src/pubspec.yaml" "$app/"
mkdir -p "$app/lib/demo" "$app/web"
cp "$here/demo.dart" "$app/lib/demo/demo.dart"
cp "$here/web/index.html" "$app/web/index.html"
python3 "$here/patch.py" "$app"

cd "$app"
# Its own Flutter settings, so this works (and changes nothing) if web builds are off in yours.
export XDG_CONFIG_HOME="$app/.config"
mkdir -p "$XDG_CONFIG_HOME/flutter"
echo '{"enable-web": true}' > "$XDG_CONFIG_HOME/flutter/settings"
flutter pub get
# fake_cloud_firestore refuses to run in release builds: its stand-ins "implement" Firebase's
# classes with a test-only mixin. This copy extends them instead, which is allowed.
if [ ! -d vendor/fake_cloud_firestore ]; then
  mkdir -p vendor
  cp -R "$(python3 -c "import json;print(next(p['rootUri'][7:] for p in json.load(open('.dart_tool/package_config.json'))['packages'] if p['name']=='fake_cloud_firestore'))")" vendor/fake_cloud_firestore
  perl -0pi -e 's/class MockFieldValueFactoryPlatform\s+with.*?implements\s+FieldValueFactoryPlatform/class MockFieldValueFactoryPlatform extends FieldValueFactoryPlatform/s' \
    vendor/fake_cloud_firestore/lib/src/mock_field_value_factory_platform.dart
  perl -0pi -e 's/(class MockFieldValuePlatform)\s+with.*?implements/$1 implements/s' vendor/fake_cloud_firestore/lib/src/mock_field_value_platform.dart
fi
printf 'dependency_overrides:\n  fake_cloud_firestore:\n    path: vendor/fake_cloud_firestore\n' > pubspec_overrides.yaml
flutter pub get
flutter build web --release --base-href /apps/toda-go/ --no-web-resources-cdn --pwa-strategy=none --no-source-maps
rm -rf "$out"
cp -R build/web "$out"
rm -rf "$out/canvaskit/skwasm"* "$out/canvaskit/wimp"* "$out"/canvaskit/*.symbols "$out"/canvaskit/*/*.symbols "$out/.last_build_id"
du -sh "$out"
