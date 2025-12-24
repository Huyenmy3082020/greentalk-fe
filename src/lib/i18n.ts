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
    debug: ENV.VITE_DEV,
    fallbackLng: "en",
    ns: ["common", "auth"],
    defaultNS: "common",
  });

export default i18n;
