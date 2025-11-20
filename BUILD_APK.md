# Build APK Instructions

## Option 1: EAS Build (Recommended)

1. Install EAS CLI:
```bash
npm install -g eas-cli
```

2. Login to Expo:
```bash
eas login
```

3. Configure build:
```bash
eas build:configure
```

4. Build APK:
```bash
eas build -p android --profile preview
```

## Option 2: Local Build

1. Install dependencies:
```bash
npx expo install expo-dev-client
```

2. Prebuild Android:
```bash
npx expo prebuild -p android
```

3. Build APK:
```bash
cd android
./gradlew assembleRelease
```

APK location: `android/app/build/outputs/apk/release/app-release.apk`

## Quick Build (EAS)

```bash
eas build -p android --profile preview --local
```
