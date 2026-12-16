import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import enCommon from './locales/en/common.json';
import enPublic from './locales/en/public.json';
import enAuth from './locales/en/auth.json';
import enCatalog from './locales/en/catalog.json';
import enFarmer from './locales/en/farmer.json';
import enCustomer from './locales/en/customer.json';
import enEvents from './locales/en/events.json';
import enPassport from './locales/en/passport.json';
import arCommon from './locales/ar/common.json';
import arPublic from './locales/ar/public.json';
import arAuth from './locales/ar/auth.json';
import arCatalog from './locales/ar/catalog.json';
import arFarmer from './locales/ar/farmer.json';
import arCustomer from './locales/ar/customer.json';
import arEvents from './locales/ar/events.json';
import arPassport from './locales/ar/passport.json';

export const LANGUAGE_DIR = { en: 'ltr', ar: 'rtl' } as const;

function applyDocumentLanguage(raw: string | undefined) {
  const lang = raw?.startsWith('ar') ? 'ar' : 'en';
  document.documentElement.lang = lang;
  document.documentElement.dir = LANGUAGE_DIR[lang];
}

// Resolves once translations are ready. main.tsx waits for it before rendering.
export const i18nReady = i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { common: enCommon, public: enPublic, auth: enAuth, catalog: enCatalog, farmer: enFarmer, customer: enCustomer, events: enEvents, passport: enPassport },
      ar: { common: arCommon, public: arPublic, auth: arAuth, catalog: arCatalog, farmer: arFarmer, customer: arCustomer, events: arEvents, passport: arPassport },
    },
    ns: ['common', 'public', 'auth', 'catalog', 'farmer', 'customer', 'events', 'passport'],
    defaultNS: 'common',
    fallbackLng: 'en',
    supportedLngs: ['en', 'ar'],
    nonExplicitSupportedLngs: true,
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'wasl.lang',
      caches: ['localStorage'],
    },
  })
  .then(() => applyDocumentLanguage(i18n.resolvedLanguage ?? i18n.language));

i18n.on('languageChanged', (lng) => applyDocumentLanguage(lng));

export default i18n;
