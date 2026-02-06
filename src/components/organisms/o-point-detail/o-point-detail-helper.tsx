import type { TFunction } from "i18next";

import { EMPTY_DATA } from "@/lib/configs";
import { PointType, PointView, type PointDetail, type PointViewType } from "@/types";
export type RecentValueChangeConfig = {
  title: string;
  showInfomation: PointViewType | null;
};
/**
 * Map point type to recent value change title and display view
 * @param type - Point type
 * @param t - i18n translate function
 * @returns Recent value change title and view type
 */
export function mapTitleRecentValueChange(
  type: string | null,
  t: TFunction,
): RecentValueChangeConfig {
  if (!type) {
    return {
      title: EMPTY_DATA,
      showInfomation: null,
    };
  }

  if ([PointType.PI].includes(type)) {
    return {
      title: t("title.recentValueChange24Hours"),
      showInfomation: PointView.BAR_CHART,
    };
  }

  if ([PointType.AI].includes(type)) {
    return {
      title: t("title.recentValueChange10Minutes"),
      showInfomation: PointView.LINE_CHART,
    };
  }

  if (type.includes(PointType.DO) || type.includes(PointType.DI) || type.includes(PointType.iDI)) {
    return {
      title: t("title.recentStatusChange1Month"),
      showInfomation: PointView.TABLE_DO_DI,
    };
  }

  if (
    type.includes(PointType.AO_ENUM) ||
    type.includes(PointType.AI_ENUM) ||
    type.includes(PointType.AO)
  ) {
    return {
      title: t("title.recentSettingChange1Month"),
      showInfomation: PointView.TABLE_AO_AI,
    };
  }

  return {
    title: EMPTY_DATA,
    showInfomation: null,
  };
}
/**
 * Map point secession status to display text
 * @param pointSecession - Point secession status value
 * @param t - i18n translate function
 * @returns Display text for secession status
 */
export function mapPointStatusDetail(pointSecession: number | null, t: TFunction): string {
  if (pointSecession === null) return EMPTY_DATA;

  if (pointSecession === 1) {
    return t("secession.disconnected");
  }
  if (pointSecession !== 1) {
    return t("secession.dropout");
  }

  return EMPTY_DATA;
}
/**
 * Map DI1 / DI2 point status value to display text
 * @param value - DI status value
 * @param t - i18n translate function
 * @returns Display text for DI status
 */
export function mapPointStatusDi1Di2(value: number | null, t: TFunction): string {
  switch (value) {
    case 3:
      return t("pointsStatus.onl");

    case 4:
      return t("pointsStatus.off");

    case null:
      return t("pointsStatus.communicationError");

    default:
      return EMPTY_DATA;
  }
}
/**
 * Map iDI point status value to display text
 * @param value - iDI status value
 * @param t - i18n translate function
 * @returns Display text for iDI status
 */
export function mapPointStatusIdi(value: number | null, t: TFunction): string {
  switch (value) {
    case 0:
      return t("pointsStatus.normal");

    case 1:
      return t("pointsStatus.alert");

    case null:
      return t("pointsStatus.communicationError");

    default:
      return EMPTY_DATA;
  }
}
/**
 * Map DO point status value to display text
 * @param value - DO status value
 * @param t - i18n translate function
 * @returns Display text for DO status
 */
export function mapPointStatusDo(value: number | null, t: TFunction): string {
  switch (value) {
    case 3:
      return t("pointsStatus.onl");

    case 4:
      return t("pointsStatus.off");

    case null:
      return EMPTY_DATA;

    default:
      return EMPTY_DATA;
  }
}
/**
 * Map point setting value to display text
 * @param value - Point setting value
 * @param t - i18n translate function
 * @returns Display text for setting status
 */
export function mapPointDetailSettingValue(value: number | null, t: TFunction) {
  if (value === null) return t("pointsStatus.abnormal");
}
/**
 * Map point detail to UI object
 * @param point - Point detail object
 * @returns UI object for point detail
 */
export function mapPointDetailToUI(point: PointDetail) {
  if (!point) return null;

  return {
    basicInfo: {
      pointId: point.pointId,
      pointName: point.pointName,
      pointType: point.pointTypeName,
      device: point.device,
      measureKind: point.measureKind,
      group1: point.group1,
      group2: point.group2,
      dataType: point.dataType,
    },
    statusInfo: {
      pointLock: point.pointLock,
      pointSecession: point.pointSecession,

      di1: point.pointStatusDi1.value,
      di2: point.pointStatusDi2.value,

      idi1: point.pointStatusIdi1.value,
      idi2: point.pointStatusIdi2.value,
      idi3: point.pointStatusIdi3.value,

      do: point.pointStatusDo.value,
    },

    alarmSettings: {
      currentAlert: point.alertInfo.alert,
      surveillanceNameList: point.surveillanceNameList,

      upperGenerate: point.maxGenerateValue,
      upperRestore: point.maxRestoreValue,
      lowerGenerate: point.minGenerateValue,
      lowerRestore: point.minRestoreValue,

      level1: point.alertLevel1,
      level2: point.alertLevel2,
      level3: point.alertLevel3,
      level4: point.alertLevel4,
    },

    measurementInfo: {
      dataTitle: point.dataTitle,
      dataUnit: point.dataUnit,
      tableData: point.tableData,
      arrayValue: point.arrayValue,
      arrayTime: point.arrayTime,
      pulseDataHourly: point.pulseDataHourly,
      analogValue: point.analogValue,
      arrayDataDate: point.arrayDataDate,
      pulseValue: point.pulseValue,
      pulseValueHour: point.pulseValueHour,
      pulseValueDay: point.pulseValueDay,
    },
  };
}
