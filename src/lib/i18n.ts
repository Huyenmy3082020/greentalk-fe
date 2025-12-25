import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import Backend from "i18next-http-backend";
import { initReactI18next } from "react-i18next";

import { ENV } from "./configs";

i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    supportedLngs: ["en", "vi", "jp"],
    debug: ENV.VITE_DEV,
    fallbackLng: "jp",
    ns: ["common", "auth"],
    defaultNS: "common",
    nonExplicitSupportedLngs: true,
    detection: {
      order: ["localStorage"],
      caches: ["localStorage"],
      lookupLocalStorage: "i18nLng",
      convertDetectedLanguage: (lng) => lng.split("-")[0],
    }
  });

export default i18n;
