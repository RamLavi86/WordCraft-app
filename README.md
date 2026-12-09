# WordCraft Island

An original 3D voxel sandbox adventure that teaches English to Hebrew-speaking children aged 7–10.

## Getting the Android APK

This repository includes a pre-configured **Capacitor Android** project (`android/`) and an automated **GitHub Actions** workflow (`.github/workflows/build-apk.yml`).

### Option A: Download APK from GitHub Actions (No Android Studio needed)
1. Export or push this repository to a GitHub repository.
2. Open the **Actions** tab on GitHub and select **Build WordCraft Island APK** (runs automatically on push, or click **Run workflow**).
3. Download the **WordCraft-Island-APK** artifact (`app-debug.apk`) and install it on your Android 9+ tablet or phone.

### Option B: Build APK Locally
Requirements: Node.js 22+, Java 21 (JDK), and Android SDK (`ANDROID_HOME`).
```bash
npm install --legacy-peer-deps
npx tsx src/core/learning/runTests.ts
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```
The compiled APK will be at `android/app/build/outputs/apk/debug/app-debug.apk`.
To install directly to a connected device:
```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

## Running Locally in Browser
```bash
npm install
npm run dev
```
Parent area default PIN: `1234` (plus adult check `47 × 3 = 141`).
