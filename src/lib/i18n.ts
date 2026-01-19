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
    supportedLngs: ["en", "vi", "ja"],
    debug: ENV.VITE_DEV,
    fallbackLng: "ja",
    ns: [
      "common",
      "auth",
      "list",
      "point-info",
      "control-list",
      "point-info-edit",
      "cycle-pattern",
      "cycle-pattern-edit",
      "point-group",
    ],
    defaultNS: "common",
    backend: {
      loadPath: `${import.meta.env.BASE_URL}locales/{{lng}}/{{ns}}.json`,
    },
    detection: {
      convertDetectedLanguage: (lng) => lng.split("-")[0],
    },
  });

export default i18n;
