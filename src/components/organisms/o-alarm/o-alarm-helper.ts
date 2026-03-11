import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { AlertLevelType, AlertType } from "@/types";
import type { TFunction } from "i18next";

/**
 * Get alert level options for dropdowns.
 * @param t - Translation function.
 * @returns Array of ASelectOption for alert levels.
 */
export const getAlertLevelOptions = (t: TFunction): ASelectOption[] => [
  { value: "100", label: t("list:detail.alarmSettings.alarmLevel1") },
  { value: "200", label: t("list:detail.alarmSettings.alarmLevel2") },
  { value: "300", label: t("list:detail.alarmSettings.alarmLevel3") },
  { value: "400", label: t("list:detail.alarmSettings.alarmLevel4") },
];

/**
 * Get confirm status options for dropdowns.
 * @param t - Translation function.
 * @returns Array of ASelectOption for confirm status.
 */
export const getConfirmStatusOptions = (t: TFunction): ASelectOption[] => [
  { value: "0", label: t("alarm:confirmOptions.unconfirmed") },
  { value: "1", label: t("alarm:confirmOptions.confirmed") },
];

/**
 * Get alert level label by value.
 * @param t - Translation function.
 * @param level - Alert level value (100, 200, 300, 400).
 * @returns Translated label for the alert level.
 */
export const getAlertLevelLabel = (t: TFunction, level: number): string => {
  const levelMap: Record<number, string> = {
    100: t("list:detail.alarmSettings.alarmLevel1"),
    200: t("list:detail.alarmSettings.alarmLevel2"),
    300: t("list:detail.alarmSettings.alarmLevel3"),
    400: t("list:detail.alarmSettings.alarmLevel4"),
  };
  return levelMap[level] ?? "";
};

export const getAlertLevelName = (t: TFunction, alertLevel: AlertLevelType) =>
  t(`common:alertLevel.${alertLevel}`);

export const getAlertTypeName = (t: TFunction, alertType: AlertType) =>
  t(`common:alertType.${alertType}`);
