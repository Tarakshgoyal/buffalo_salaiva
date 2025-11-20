import { useState } from 'react';
import { StyleSheet, TouchableOpacity, Image, ActivityIndicator, View, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '@/contexts/LanguageContext';

export default function HomeScreen() {
  const { language, setLanguage, theme, setTheme, t } = useLanguage();
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const colors = theme === 'dark' 
    ? { bg: '#1a1a2e', card: '#16213e', primary: '#0f3460', accent: '#e94560', text: '#fff' }
    : { bg: '#f0f4f8', card: '#fff', primary: '#4a90e2', accent: '#e94560', text: '#333' };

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
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.primary }]} onPress={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
          <Ionicons name={theme === 'light' ? 'moon' : 'sunny'} size={20} color="#fff" />
        </TouchableOpacity>
        <ThemedText type="title" style={[styles.title, { color: colors.text }]}>{t.title}</ThemedText>
        <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.primary }]} onPress={() => setLanguage(language === 'en' ? 'hi' : 'en')}>
          <ThemedText style={styles.langText}>{language === 'en' ? 'हिं' : 'EN'}</ThemedText>
        </TouchableOpacity>
      </View>
      
      {!image && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={[styles.button, { backgroundColor: colors.accent }]} onPress={() => pickImage(true)}>
            <Ionicons name="camera" size={32} color="#fff" />
            <ThemedText style={styles.buttonText}>{t.takePhoto}</ThemedText>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]} onPress={() => pickImage(false)}>
            <Ionicons name="images" size={32} color="#fff" />
            <ThemedText style={styles.buttonText}>{t.chooseGallery}</ThemedText>
          </TouchableOpacity>
        </View>
      )}

      {image && (
        <View style={styles.resultContainer}>
          <Image source={{ uri: image }} style={styles.image} />
          
          {loading && <ActivityIndicator size="large" color={colors.accent} style={styles.loader} />}
          
          {result && !result.error && (
            <View style={[styles.predictionCard, { backgroundColor: colors.card }]}>
              <ThemedText style={[styles.predictionLabel, { color: colors.text, opacity: 0.7 }]}>{t.prediction}</ThemedText>
              <ThemedText style={[styles.predictionValue, { color: colors.accent }]}>{result.class}</ThemedText>
              <ThemedText style={[styles.confidence, { color: colors.text }]}>{t.confidence}: {(result.confidence * 100).toFixed(1)}%</ThemedText>
              
              <View style={styles.probabilities}>
                <View style={styles.probItem}>
                  <ThemedText style={[styles.probLabel, { color: colors.text, opacity: 0.7 }]}>NB</ThemedText>
                  <ThemedText style={[styles.probValue, { color: colors.primary }]}>{(result.probabilities.NB * 100).toFixed(1)}%</ThemedText>
                </View>
                <View style={styles.probItem}>
                  <ThemedText style={[styles.probLabel, { color: colors.text, opacity: 0.7 }]}>NBH</ThemedText>
                  <ThemedText style={[styles.probValue, { color: colors.primary }]}>{(result.probabilities.NBH * 100).toFixed(1)}%</ThemedText>
                </View>
              </View>
            </View>
          )}
          
          <TouchableOpacity style={[styles.resetButton, { backgroundColor: colors.accent }]} onPress={() => { setImage(null); setResult(null); }}>
            <ThemedText style={styles.resetText}>{t.analyzeAnother}</ThemedText>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, marginBottom: 30 },
  title: { fontSize: 22, fontWeight: 'bold', flex: 1, textAlign: 'center', marginHorizontal: 10 },
  iconButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  langText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  buttonContainer: { flex: 1, justifyContent: 'center', gap: 20 },
  button: { padding: 20, borderRadius: 20, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 8 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  resultContainer: { flex: 1, alignItems: 'center' },
  image: { width: 280, height: 280, borderRadius: 140, marginBottom: 20, borderWidth: 4, borderColor: '#e94560' },
  loader: { marginVertical: 20 },
  predictionCard: { padding: 25, borderRadius: 20, width: '100%', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 5 },
  predictionLabel: { fontSize: 16 },
  predictionValue: { fontSize: 42, fontWeight: 'bold', marginVertical: 10 },
  confidence: { fontSize: 18, marginBottom: 15 },
  probabilities: { flexDirection: 'row', gap: 40, marginTop: 10 },
  probItem: { alignItems: 'center' },
  probLabel: { fontSize: 14 },
  probValue: { fontSize: 22, fontWeight: '600', marginTop: 5 },
  resetButton: { marginTop: 20, padding: 15, borderRadius: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 8 },
  resetText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
