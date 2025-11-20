# Buffalo Saliva Classifier - Offline App

Fully offline React Native app for binary prediction (NB vs NBH).

## Setup

1. Install dependencies:
```bash
npm install
npx expo install expo-image-manipulator
```

2. Run the app:
```bash
npm start
```

Press `a` for Android or `i` for iOS

## Features

- 📸 Camera & Gallery support
- 🔄 Image preprocessing (256x256 resize)
- 🎯 Binary prediction (NB/NBH)
- 📊 Confidence scores
- 📱 Fully offline - no backend needed
- 🎨 Beautiful UI

## Model

TFLite model located at: `assets/models/mobilenet_transfer_model.tflite`

Note: Currently using mock predictions. To integrate real TFLite inference, use react-native-tflite or similar library.
