import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";
import {
  ControlSettingsModeValue,
  PointType,
  type ControlSettingBatchPointItem,
  type ControlExecutionRequest,
  type ControlSettingsMode,
  type PointControlSettings,
  type BuildPayloadParams,
  type BatchData,
  type ControlSettingsPointResultType,
  ControlSettingsPointResult,
  type OverallResultType,
} from "@/types";

/**
 * Returns true if the value contains a prohibited character.
 */
export function hasProhibitedCharacter(value: string): boolean {
  return PROHIBITED_CHARS_REGEX.test(value);
}

/**
 * Validates Ao text input against significantL (integer digits) and significantR (decimal digits).
 * Returns true when the value is valid.
 *
 * Example: significantL="3", significantR="2"
 *   "123.45" → valid (3 int, 2 dec)
 *   "1234.5" → invalid (4 int > 3)
 *   "12.345" → invalid (3 dec > 2)
 *   "123"    → valid (3 int, 0 dec)
 *   ""       → valid (empty is ok)
 */
export function validateAoValue(
  value: string,
  significantL: string,
  significantR: string,
): boolean {
  if (!value) return true;

  const trimmed = value.trim();
  if (trimmed === "") return true;

  // Must be a valid number
  if (isNaN(Number(trimmed))) return false;

  const sigL = parseInt(significantL, 10);
  const sigR = parseInt(significantR, 10);
  if (isNaN(sigL) || isNaN(sigR)) return true; // no constraint info → pass

  const parts = trimmed.split(".");
  const intPart = parts[0].replace(/^-/, ""); // remove negative sign
  const decPart = parts[1] ?? "";

  return intPart.length <= sigL && decPart.length <= sigR;
}

/**
 * Builds the `value` (kValue) field for each point:
 *
 * | Mode       | PointType | value =                        |
 * |------------|-----------|--------------------------------|
 * | Bulk       | Ao        | Unit name from bulk unit label |
 * | Individual | Ao        | Unit name from that row        |
 * | Any        | Ao(Enum)  | Selected option's value        |
 * | Bulk       | Do        | Bulk Do select value           |
 * | Individual | Do        | Row's Do select value          |
 */
export function buildKValue(
  mode: ControlSettingsMode,
  row: PointControlSettings,
  settingValue: string,
  batchData: BatchData,
): string {
  if (row.pointTypeName === PointType.AO_ENUM) {
    return settingValue;
  }

  if (row.pointTypeName === PointType.AO) {
    return mode === ControlSettingsModeValue.BATCH ? batchData.batchUnitName : row.unitName;
  }

  // Do
  return mode === ControlSettingsModeValue.BATCH ? batchData.batchDoValue : settingValue;
}

/**
 * Constructs the ControlExecutionRequest payload for the API.
 */
export function buildExecutionPayload({
  execMode,
  mode,
  checkedRows,
  settingValues,
  batchData,
}: BuildPayloadParams): ControlExecutionRequest {
  const controlType = mode === ControlSettingsModeValue.BATCH ? 0 : 1;

  const pointSettingList: ControlSettingBatchPointItem[] = checkedRows.map((row) => {
    // Determine settingValue per point
    const settingValue =
      mode === ControlSettingsModeValue.BATCH
        ? row.pointTypeName === PointType.AO
          ? batchData.batchAoValue
          : batchData.batchDoValue
        : (settingValues[row.pointId] ?? row.settingValueName ?? "");

    return {
      execMode,
      pointId: parseInt(row.pointId, 10),
      pointTypeName: row.pointTypeName,
      settingValue,
      significantL: row.significantL,
      significantR: row.significantR,
      value: buildKValue(mode, row, settingValue, batchData),
    };
  });

  // Batch Ao: compute MIN significant digits across all Ao rows
  const aoRows = checkedRows.filter((r) => r.pointTypeName === PointType.AO);
  const batchSigL =
    aoRows.length > 0 ? String(Math.min(...aoRows.map((r) => parseInt(r.significantL, 10)))) : "";
  const batchSigR =
    aoRows.length > 0 ? String(Math.min(...aoRows.map((r) => parseInt(r.significantR, 10)))) : "";

  return {
    pointSettingList,
    controlType,
    pointTypeName: mode === ControlSettingsModeValue.BATCH ? batchData.pointTypeName : "",
    batchSettingValue:
      batchData.pointTypeName === PointType.AO ? batchData.batchAoValue : batchData.batchDoValue,
    batchSignificantL: batchSigL,
    batchSignificantR: batchSigR,
    batchValue:
      mode === ControlSettingsModeValue.BATCH
        ? buildKValue(
            mode,
            { pointTypeName: batchData.pointTypeName } as PointControlSettings,
            batchData.pointTypeName === PointType.AO
              ? batchData.batchAoValue
              : batchData.batchDoValue,
            batchData,
          )
        : "",
  };
}

/**
 * Computes the overall result after write phase.
 */
export function computeOverallResult(
  rows: PointControlSettings[],
  t: TFunction,
): OverallResultType {
  const total = rows.length;
  if (total === 0) return { text: "", status: null, total: 0, successCount: 0 };

  const successCount = rows.filter((r) => r.result === "1").length;
  const failCount = total - successCount;

  if (failCount === 0)
    return {
      text: t("toolbar.allSuccess", { count: successCount, total }),
      status: "success",
      successCount,
      total,
    };

  if (successCount === 0)
    return {
      text: t("toolbar.allFailed", { count: 0, total }),
      status: "failure",
      successCount: 0,
      total,
    };

  return {
    text: t("toolbar.partialSuccess", { count: successCount, total }),
    status: "partial",
    successCount,
    total,
  };
}

export const getPointControlSettingResult = (
  t: TFunction,
  result: ControlSettingsPointResultType,
) => {
  return {
    [ControlSettingsPointResult.FAILED]: t("table.fail"),
    [ControlSettingsPointResult.SUCCESS]: t("table.success"),
  }[result];
};
