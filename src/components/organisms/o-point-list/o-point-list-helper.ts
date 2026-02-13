import { TABLE_CONFIG } from "../../../lib/configs/table";

import type { TFunction } from "i18next";

import { EMPTY_DATA } from "@/lib/constants";
import { PointType, type PointListPage } from "@/types";

export function mapPointLockI18n(pointLock: number | null, t: TFunction): string {
  if (pointLock === null) return TABLE_CONFIG.cellEmpty;

  return pointLock === 1 ? t("lock.locking") : TABLE_CONFIG.cellEmpty;
}

export function mapPointSecessionI18n(pointSecession: number | null, t: TFunction): string {
  if (pointSecession === null) return TABLE_CONFIG.cellEmpty;

  if (pointSecession === 1) {
    return t("secession.disconnected");
  }

  return TABLE_CONFIG.cellEmpty;
}
export function mapPointSecessionDetail(pointSecession: number | null, t: TFunction): string {
  if (pointSecession === null) return TABLE_CONFIG.cellEmpty;

  if (pointSecession === 1) {
    return t("secession.disconnected");
  }
  if (pointSecession !== 1) {
    return t("secession.dropout");
  }

  return TABLE_CONFIG.cellEmpty;
}

export function mapPointAlertLevelI18n(value: number | null, t: TFunction): string {
  if (value === null) {
    return EMPTY_DATA;
  }

  // ===== 1 level =====
  const baseMap: Record<number, string> = {
    0: "none",
    1: "normal",
    2: "abnormal",
    3: "alarm",
    100: "al100",
    200: "al200",
    300: "al300",
    400: "al400",
  };

  if (baseMap[value]) {
    return t(`alertSelect.${baseMap[value]}`);
  }

  // ===== 2 DI =====
  const idi2Map: Record<number, string> = {
    4: "idi_00",
    5: "idi_01",
    6: "idi_0n",
    7: "idi_10",
    8: "idi_11",
    9: "idi_1n",
    10: "idi_n0",
    11: "idi_n1",
    12: "idi_nn",
  };

  if (idi2Map[value]) {
    return t(`alertSelect.${idi2Map[value]}`);
  }

  // ===== 3 DI =====
  const idi3Map: Record<number, string> = {
    13: "idi_000",
    14: "idi_001",
    15: "idi_010",
    16: "idi_011",
    17: "idi_0n0",
    18: "idi_0n1",
    19: "idi_0nn",
    20: "idi_00n",
    21: "idi_01n",

    22: "idi_100",
    23: "idi_101",
    24: "idi_110",
    25: "idi_111",
    26: "idi_1n0",
    27: "idi_1n1",
    28: "idi_1nn",
    29: "idi_10n",
    30: "idi_11n",

    31: "idi_n00",
    32: "idi_n01",
    33: "idi_n10",
    34: "idi_n11",
    35: "idi_nn0",
    36: "idi_nn1",
    37: "idi_nnn",
    38: "idi_n0n",
    39: "idi_n1n",
  };

  if (idi3Map[value]) {
    return t(`alertSelect.${idi3Map[value]}`);
  }

  return EMPTY_DATA;
}

// check point type is digital
// check can show do control icon
//  - User is logged in as Admin or Super User
// point_secession = 0 (not in secession state)
//  digital_point_status_output != NULL (normal status)
//  point_dummy = 0 (real point)
//  point_lock = 0 (unlocked)
export function canShowDoControlIcon(point: PointListPage, canViewIndividual: boolean): boolean {
  if (point.pointTypeName !== PointType.DO) {
    return false;
  }

  if (!canViewIndividual) {
    return false;
  }

  if (point.pointSecession?.pointSecession !== 0) {
    return false;
  }

  if (point.pointStatus?.value !== null) {
    return false;
  }

  if (point.pointDummy !== "0") {
    return false;
  }

  if (point.operationLock?.pointOperationLock !== 0) {
    return false;
  }
  if (point.pointStatusDo.value === 5) {
    return false;
  }
  return true;
}

// For AO point: show additional control icon when conditions are met
// {
//   "role": "Admin | Super User",
//   "point_secession": 0,   // not in secession state
//   "point_status": 0,      // normal status
//   "point_dummy": 0,       // real point
//   "point_lock": 0         // unlocked
// }
export function canShowAnalogControlIcon(
  point: PointListPage,
  canViewPointDetail: boolean,
): boolean {
  if (point.pointTypeName !== PointType.AO && point.pointTypeName !== PointType.AO_ENUM) {
    return false;
  }

  if (!canViewPointDetail) {
    return false;
  }

  if (point.pointSecession?.pointSecession !== 0) {
    return false;
  }

  if (point.pointStatus?.value !== 0) {
    return false;
  }

  if (point.pointDummy !== "0") {
    return false;
  }

  if (point.operationLock?.pointOperationLock !== 0) {
    return false;
  }

  return true;
}

/**
 * Resolve digital point status
 *
 * Enum backend:
 * 3 = ON
 * 4 = OFF
 * 5 = ABNORMAL
 *
 * Display rule:
 * - ON / OFF: text
 * - ABNORMAL: i18n
 */

export const getDigitalStatusOptions = (t: TFunction) => [
  { label: t("pointsStatus.normal"), value: "0" },
  { label: t("pointsStatus.communicationError"), value: "1" },
  { label: t("pointsStatus.startingUp"), value: "2" },
  { label: "ON", value: "3" },
  { label: "OFF", value: "4" },
  { label: t("pointsStatus.abnormal"), value: "5" },
];
