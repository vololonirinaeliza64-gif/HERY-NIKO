import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import fr from './locales/fr.json';
import mg from './locales/mg.json';

export type SupportedLanguage = 'fr' | 'en' | 'mg';

const STORAGE_KEY = 'luciano_lang';

function getInitialLanguage(): SupportedLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'fr' || saved === 'en' || saved === 'mg') {
      return saved;
    }
  } catch {
    // Ignore storage access issues
  }
  return 'fr';
}

const initialLng = getInitialLanguage();

void i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: fr },
    en: { translation: en },
    mg: { translation: mg },
  },
  lng: initialLng,
  fallbackLng: 'fr',
  interpolation: {
    escapeValue: false,
  },
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLng;
}

i18n.on('languageChanged', (lng) => {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
  }
  try {
    localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    // Ignore storage access issues
  }
});

export default i18n;
