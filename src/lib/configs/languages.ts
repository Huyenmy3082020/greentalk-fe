import { enUS, ja, vi } from "date-fns/locale";

import { EnglishIcon, JapanIcon, VietNamIcon } from "@/components/atoms/a-icon";

export const LANGUAGES = {
  ja: {
    label: "日本語",
    icon: JapanIcon,
    dateLocale: ja,
  },
  vi: {
    label: "Việt Nam",
    icon: VietNamIcon,
    dateLocale: vi,
  },
  en: {
    label: "English",
    icon: EnglishIcon,
    dateLocale: enUS,
  },
} as const;

export type LanguageCode = keyof typeof LANGUAGES;
