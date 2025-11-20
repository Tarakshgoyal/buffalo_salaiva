# Buffalo Saliva Classifier App

Beautiful React Native app for binary prediction (NB vs NBH) using MobileNet model.

## Setup Instructions

### 1. Install Python Dependencies
```bash
cd api
pip install -r requirements.txt
```

### 2. Install React Native Dependencies
```bash
npm install
```

### 3. Start Flask Server
```bash
cd api
python server.py
```

### 4. Update API URL
Find your computer's IP address:
- Windows: `ipconfig` (look for IPv4 Address)
- Mac/Linux: `ifconfig` or `ip addr`

Update `API_URL` in:
- `app/(tabs)/index.tsx`
- `app/modal.tsx`

Replace `192.168.1.100` with your actual IP address.

### 5. Run the App
```bash
npm start
```

Then press:
- `a` for Android
- `i` for iOS
- `w` for web

## Features

- 📸 Take photo with camera
- 🖼️ Choose image from gallery
- 🔄 Circular image preprocessing (preserves original logic)
- 🎯 Binary prediction (NB/NBH)
- 📊 Confidence scores and probabilities
- 🎨 Beautiful, modern UI

## Architecture

- **Frontend**: React Native + Expo
- **Backend**: Flask API (Python)
- **Model**: MobileNet Transfer Learning (.h5)
- **Preprocessing**: Exact same logic as nn_inferencing.py

## API Endpoints

- `POST /predict` - Send base64 image, get prediction
- `GET /health` - Check server status
