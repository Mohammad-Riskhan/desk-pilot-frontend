import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import si from './locales/si.json'
import ta from './locales/ta.json'

export const languages = ['en', 'si', 'ta'] as const

i18n.on('languageChanged', () => {
  document.documentElement.lang = i18n.resolvedLanguage ?? 'en'
})

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en }, si: { translation: si }, ta: { translation: ta } },
    supportedLngs: languages,
    load: 'languageOnly',
    // Text that has no Sinhala or Tamil version yet is shown in English
    fallbackLng: 'en',
    interpolation: { escapeValue: false }, // React already escapes
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'deskpilot.language',
    },
  })

export default i18n
