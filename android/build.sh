#!/bin/bash
# Build Califnco Android APK WITHOUT gradle/maven (offline) using Android SDK build-tools.
# Chain: aapt2 (resources) -> javac (compile) -> d8 (dex) -> zip -> zipalign -> apksigner.
set -euo pipefail

SDK="${ANDROID_HOME:-$HOME/Android/Sdk}"
BT="$SDK/build-tools/36.0.0"
PLAT="$SDK/platforms/android-36/android.jar"
JAVA_HOME="${JAVA_HOME:-$HOME/.sdkman/candidates/java/current}"
export PATH="$JAVA_HOME/bin:$PATH"

HERE="$(cd "$(dirname "$0")" && pwd)"
BUILD="$HERE/build"
GEN="$BUILD/gen"; CLS="$BUILD/classes"; DEX="$BUILD/dex"; FLAT="$BUILD/flat"
rm -rf "$BUILD"; mkdir -p "$GEN" "$CLS" "$DEX" "$FLAT"

echo "==> aapt2 compile resources"
"$BT/aapt2" compile --dir "$HERE/res" -o "$FLAT"/

echo "==> aapt2 link (resources + manifest + assets)"
"$BT/aapt2" link -o "$BUILD/base.apk" \
  -I "$PLAT" \
  --manifest "$HERE/AndroidManifest.xml" \
  -R "$FLAT"/*.flat \
  --auto-add-overlay \
  --java "$GEN" \
  -A "$HERE/assets"

echo "==> javac compile"
find "$HERE/src" "$GEN" -name '*.java' > "$BUILD/sources.txt"
javac -source 1.8 -target 1.8 -bootclasspath "$PLAT" -classpath "$PLAT" \
  -d "$CLS" @"$BUILD/sources.txt"

echo "==> d8 dex"
find "$CLS" -name '*.class' > "$BUILD/classes.txt"
"$BT/d8" --lib "$PLAT" --min-api 24 --output "$DEX" $(cat "$BUILD/classes.txt")

echo "==> assemble apk"
cp "$BUILD/base.apk" "$BUILD/app.unsigned.apk"
# inject classes.dex into the apk root
(cd "$DEX" && zip -q -j "$BUILD/app.unsigned.apk" classes.dex)

echo "==> zipalign"
"$BT/zipalign" -f -p 4 "$BUILD/app.unsigned.apk" "$BUILD/app.aligned.apk"

echo "==> sign"
KS="$HERE/debug.keystore"
if [ ! -f "$KS" ]; then
  keytool -genkeypair -v -keystore "$KS" -storepass android -keypass android \
    -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Califnco Debug, OU=Dev, O=Califnco, C=IN" >/dev/null 2>&1
fi
"$BT/apksigner" sign --ks "$KS" --ks-pass pass:android --key-pass pass:android \
  --out "$HERE/Califnco.apk" "$BUILD/app.aligned.apk"
"$BT/apksigner" verify "$HERE/Califnco.apk"

echo "==> DONE: $HERE/Califnco.apk"
ls -lh "$HERE/Califnco.apk"
