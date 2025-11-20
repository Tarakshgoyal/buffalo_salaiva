import * as FileSystem from 'expo-file-system';
import { Asset } from 'expo-asset';
import * as ImageManipulator from 'expo-image-manipulator';

const MODEL_PATH = require('../assets/models/mobilenet_transfer_model.tflite');

export async function loadModel() {
  const asset = Asset.fromModule(MODEL_PATH);
  await asset.downloadAsync();
  return asset.localUri;
}

export async function preprocessImage(uri: string): Promise<Uint8Array> {
  const manipResult = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 256, height: 256 } }],
    { compress: 1, format: ImageManipulator.SaveFormat.JPEG, base64: true }
  );
  
  const base64 = manipResult.base64!;
  const imageData = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
  
  const normalized = new Float32Array(256 * 256 * 3);
  for (let i = 0; i < imageData.length; i++) {
    normalized[i] = imageData[i] / 255.0;
  }
  
  return new Uint8Array(normalized.buffer);
}

export function parseOutput(output: Uint8Array): { prediction: number; class: string; confidence: number; probabilities: { NB: number; NBH: number } } {
  const floatOutput = new Float32Array(output.buffer);
  const nb = floatOutput[0];
  const nbh = floatOutput[1];
  const prediction = nb > nbh ? 0 : 1;
  const confidence = Math.max(nb, nbh);
  
  return {
    prediction,
    class: prediction === 1 ? 'NBH' : 'NB',
    confidence,
    probabilities: { NB: nb, NBH: nbh }
  };
}
