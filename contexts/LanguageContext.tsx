import React, { createContext, useContext, useState } from 'react';

type Language = 'en' | 'hi';
type Theme = 'light' | 'dark';

const translations = {
  en: {
    title: 'Buffalo Saliva Classifier',
    takePhoto: 'Take Photo',
    chooseGallery: 'Choose from Gallery',
    prediction: 'Prediction',
    confidence: 'Confidence',
    analyzeAnother: 'Analyze Another Image',
  },
  hi: {
    title: 'भैंस लार वर्गीकरण',
    takePhoto: 'फोटो लें',
    chooseGallery: 'गैलरी से चुनें',
    prediction: 'भविष्यवाणी',
    confidence: 'विश्वास',
    analyzeAnother: 'दूसरी छवि का विश्लेषण करें',
  },
};

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  t: typeof translations.en;
}>({
  language: 'en',
  setLanguage: () => {},
  theme: 'light',
  setTheme: () => {},
  t: translations.en,
});

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('light');

  return (
    <LanguageContext.Provider value={{ language, setLanguage, theme, setTheme, t: translations[language] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
