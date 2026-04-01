import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import Backend from "i18next-http-backend";
import { initReactI18next } from "react-i18next";

import { LANGUAGES } from "./configs/languages";

i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    supportedLngs: Object.keys(LANGUAGES),
    debug: false,
    fallbackLng: "ja",
    ns: [
      "common",
      "auth",
      "list",
      "point-info",
      "control-list",
      "control-detail",
      "surveillance-info",
      "surveillance-term",
      "point-info-edit",
      "cycle-pattern",
      "cycle-pattern-edit",
      "point-group",
      "alarm",
      "point-select-popup",
      "official-demand",
      "alarm-popup",
      "graphic",
      "management-graph",
      "database-construction",
      "control-settings",
      "surveillance-info-setting",
      "pcs-status",
      "device-batch",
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
