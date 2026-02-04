import type { TFunction } from "i18next";

import { TABLE_CONFIG } from "@/lib/configs/table";

export const getSettingValueOptions = (t: TFunction) => [
  { label: t("statusValue.normal"), value: "0" },
  { label: t("statusValue.unusual"), value: "1" },
  { label: t("statusValue.starting"), value: "2" },
  { label: t("statusValue.on"), value: "3" },
  { label: t("statusValue.off"), value: "4" },
  { label: t("statusValue.abnormality"), value: "5" },
  { label: t("statusValue.unavailable"), value: "6" },
  { label: t("statusValue.inspection"), value: "7" },
  { label: t("statusValue.lock"), value: "8" },
  { label: t("statusValue.illegal"), value: "9" },
];
export function mapSettingValueI18n(value: number, t: TFunction): string {
  if (value === null) {
    return TABLE_CONFIG.cellEmpty;
  }

  switch (value) {
    case 0:
      return t("statusValue.normal");
    case 1:
      return t("statusValue.unusual");
    case 2:
      return t("statusValue.starting");
    case 3:
      return t("statusValue.on");
    case 4:
      return t("statusValue.off");
    case 5:
      return t("statusValue.abnormality");
    case 6:
      return t("statusValue.unavailable");
    case 7:
      return t("statusValue.inspection");
    case 8:
      return t("statusValue.lock");
    case 9:
      return t("statusValue.illegal");
    default:
      return TABLE_CONFIG.cellEmpty;
  }
}
