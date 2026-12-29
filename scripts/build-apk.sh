#!/usr/bin/env bash
# Crea l'APK firmato della versione indicata in package.json → release/ChefHub-<versione>.apk
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(node -p "require('./package.json').version")
[ -f keystore.properties ] || { echo "Manca keystore.properties: senza la chiave originale Android rifiuta l'aggiornamento."; exit 1; }
npx vitest run
npm run build
npx cap sync android
(cd android && ./gradlew ${GRADLE_ARGS:-} assembleRelease --console=plain)
mkdir -p release
cp android/app/build/outputs/apk/release/app-release.apk "release/ChefHub-$V.apk"
SDK=${ANDROID_HOME:-$(sed -n 's/^sdk.dir=//p' android/local.properties)}
"$(ls -d "$SDK"/build-tools/* | sort -V | tail -1)/apksigner" verify --print-certs "release/ChefHub-$V.apk" | grep -i 'SHA-256'
sha256sum "release/ChefHub-$V.apk"
