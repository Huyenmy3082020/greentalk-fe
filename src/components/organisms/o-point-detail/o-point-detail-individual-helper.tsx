import type { TFunction } from "i18next";

import { EMPTY_DATA } from "@/lib/constants";
import { PointType } from "@/types";

export const mapSettingValueIndividual = (
  pointTypeName: string,
  currentValueName: string,
  unit?: string,
) => {
  switch (pointTypeName) {
    case PointType.AO:
      return (
        <div className="flex items-baseline">
          <span>{currentValueName}</span>
          <span className="text-sm pl-2">{unit}</span>
        </div>
      );
    case PointType.DO:
      return <span>{currentValueName}</span>;
    case PointType.AO_ENUM:
      return (
        <div className="flex items-baseline">
          <span>{currentValueName}</span>
        </div>
      );
  }
};
export const mapResultIndividual = (isSuccess: boolean, isError: boolean, t: TFunction) => {
  if (isSuccess) {
    return t("result.success");
  }

  if (isError) {
    return t("result.failure");
  }

  return null;
};

/**
 * Check if the individual control is displayed
 * @param pointTypeName - Point type name
 * @param settingValue - Setting value
 * @returns True if the individual control is displayed, false otherwise
 */
export const isDisplayIndividual = (
  pointTypeName: string,
  settingValue: string | null,
): boolean | null => {
  if (pointTypeName === PointType.AO) {
    if (settingValue === null) {
      return false;
    }
  } else if (pointTypeName === PointType.AO_ENUM) {
    if (settingValue === null) {
      return false;
    }
  } else if (pointTypeName === PointType.DO) {
    if (settingValue !== "ON" && settingValue !== "OFF") {
      return false;
    }
  }
  return true;
};

export const mapControlIndividualDecimalLimit = (
  significantL: string,
  significantR: string,
  t: TFunction,
  pointType: string,
) => {
  if (pointType !== PointType.AO) {
    return EMPTY_DATA;
  }

  return t("validation.decimalLimit", {
    integer: significantL,
    decimal: significantR,
  });
};
