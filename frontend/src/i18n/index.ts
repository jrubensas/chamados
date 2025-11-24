import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'react-native-localize';
import pt from './locales/pt.json';
import en from './locales/en.json';
import fr from './locales/fr.json';

const resources = {
  'pt-BR': { translation: pt },
  'en-US': { translation: en },
  'fr-FR': { translation: fr },
};

const languageDetector = {
  type: 'languageDetector' as const,
  async: true,
  detect: (callback: (lng: string) => void) => {
    const locales = Localization.getLocales();
    const language = locales[0]?.languageCode || 'pt';
    const region = locales[0]?.countryCode || 'BR';
    const locale = `${language}-${region}`;
    callback(locale);
  },
  init: () => {},
  cacheUserLanguage: () => {},
};

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'pt-BR',
    compatibilityJSON: 'v3',
    interpolation: {
      escapeValue: false,
    },
  });

// Função helper para mudar idioma
export const changeLanguage = (lng: string) => {
  const supportedLangs = ['pt-BR', 'en-US', 'fr-FR'];
  const lang = supportedLangs.includes(lng) ? lng : 'pt-BR';
  return i18n.changeLanguage(lang);
};

// Função helper para obter idioma atual
export const getCurrentLanguage = () => {
  return i18n.language || 'pt-BR';
};

export default i18n;


