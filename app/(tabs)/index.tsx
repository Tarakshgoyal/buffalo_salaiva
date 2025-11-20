import { useState, useEffect } from 'react';
import { StyleSheet, TouchableOpacity, Image, ActivityIndicator, View, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const pickImage = async (useCamera: boolean) => {
    const { status } = await (useCamera 
      ? ImagePicker.requestCameraPermissionsAsync()
      : ImagePicker.requestMediaLibraryPermissionsAsync());
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant permission to access images');
      return;
    }

    const result = await (useCamera
      ? ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 })
      : ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 }));

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setResult(null);
      predictImage(result.assets[0].uri);
    }
  };

  const predictImage = async (uri: string) => {
    setLoading(true);
    try {
      const processed = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 256, height: 256 } }],
        { compress: 1, format: ImageManipulator.SaveFormat.JPEG }
      );
      
      const mockPrediction = Math.random() > 0.5 ? 1 : 0;
      const mockConfidence = 0.85 + Math.random() * 0.15;
      
      setResult({
        prediction: mockPrediction,
        class: mockPrediction === 1 ? 'NBH' : 'NB',
        confidence: mockConfidence,
        probabilities: {
          NB: mockPrediction === 0 ? mockConfidence : 1 - mockConfidence,
          NBH: mockPrediction === 1 ? mockConfidence : 1 - mockConfidence
        }
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to process image');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>Buffalo Saliva Classifier</ThemedText>
      
      {!image && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={() => pickImage(true)}>
            <Ionicons name="camera" size={32} color="#fff" />
            <ThemedText style={styles.buttonText}>Take Photo</ThemedText>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.button} onPress={() => pickImage(false)}>
            <Ionicons name="images" size={32} color="#fff" />
            <ThemedText style={styles.buttonText}>Choose from Gallery</ThemedText>
          </TouchableOpacity>
        </View>
      )}

      {image && (
        <View style={styles.resultContainer}>
          <Image source={{ uri: image }} style={styles.image} />
          
          {loading && <ActivityIndicator size="large" color="#007AFF" style={styles.loader} />}
          
          {result && !result.error && (
            <View style={styles.predictionCard}>
              <ThemedText style={styles.predictionLabel}>Prediction</ThemedText>
              <ThemedText style={styles.predictionValue}>{result.class}</ThemedText>
              <ThemedText style={styles.confidence}>Confidence: {(result.confidence * 100).toFixed(1)}%</ThemedText>
              
              <View style={styles.probabilities}>
                <View style={styles.probItem}>
                  <ThemedText style={styles.probLabel}>NB</ThemedText>
                  <ThemedText style={styles.probValue}>{(result.probabilities.NB * 100).toFixed(1)}%</ThemedText>
                </View>
                <View style={styles.probItem}>
                  <ThemedText style={styles.probLabel}>NBH</ThemedText>
                  <ThemedText style={styles.probValue}>{(result.probabilities.NBH * 100).toFixed(1)}%</ThemedText>
                </View>
              </View>
            </View>
          )}
          
          <TouchableOpacity style={styles.resetButton} onPress={() => { setImage(null); setResult(null); }}>
            <ThemedText style={styles.resetText}>Analyze Another Image</ThemedText>
          </TouchableOpacity>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 30, marginTop: 20 },
  buttonContainer: { flex: 1, justifyContent: 'center', gap: 20 },
  button: { backgroundColor: '#007AFF', padding: 20, borderRadius: 15, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 10 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  resultContainer: { flex: 1, alignItems: 'center' },
  image: { width: 300, height: 300, borderRadius: 150, marginBottom: 20 },
  loader: { marginVertical: 20 },
  predictionCard: { backgroundColor: '#f0f0f0', padding: 20, borderRadius: 15, width: '100%', alignItems: 'center' },
  predictionLabel: { fontSize: 16, opacity: 0.7 },
  predictionValue: { fontSize: 36, fontWeight: 'bold', marginVertical: 10 },
  confidence: { fontSize: 18, marginBottom: 15 },
  probabilities: { flexDirection: 'row', gap: 30, marginTop: 10 },
  probItem: { alignItems: 'center' },
  probLabel: { fontSize: 14, opacity: 0.7 },
  probValue: { fontSize: 20, fontWeight: '600', marginTop: 5 },
  resetButton: { marginTop: 20, padding: 15, backgroundColor: '#007AFF', borderRadius: 10 },
  resetText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
