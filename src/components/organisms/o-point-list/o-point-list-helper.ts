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
  switch (value) {
    case null:
      return TABLE_CONFIG.cellEmpty;

    case 0:
      return t("alertSelect.noAlert");

    case 1:
      return t("alertSelect.normal");

    case 2:
      return t("alertSelect.abnormal");

    case 3:
      return t("alertSelect.alarm");

    case 4:
      return t("alertSelect.idi00");

    case 5:
      return t("alertSelect.idi0null");

    case 6:
      return t("alertSelect.idi10");

    case 7:
      return t("alertSelect.idi1null");

    case 8:
      return t("alertSelect.idi11");

    case 9:
      return t("alertSelect.idi001");

    case 10:
      return t("alertSelect.idi0null1");

    case 100:
      return t("alertSelect.al100");

    case 200:
      return t("alertSelect.al200");

    case 300:
      return t("alertSelect.al300");

    case 400:
      return t("alertSelect.al400");

    default:
      return TABLE_CONFIG.cellEmpty;
  }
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

export const getAlertOptions = (t: TFunction) => [
  { label: t("alertSelect.noAlert"), value: "0" },
  { label: t("alertSelect.normal"), value: "1" },
  { label: t("alertSelect.abnormal"), value: "2" },
  { label: t("alertSelect.alarm"), value: "3" },

  { label: t("alertSelect.idi00"), value: "4" },
  { label: t("alertSelect.idi0null"), value: "5" },
  { label: t("alertSelect.idi10"), value: "6" },
  { label: t("alertSelect.idi1null"), value: "7" },
  { label: t("alertSelect.idi11"), value: "8" },
  { label: t("alertSelect.idi001"), value: "9" },
  { label: t("alertSelect.idi0null1"), value: "10" },

  { label: t("alertSelect.al100"), value: "100" },
  { label: t("alertSelect.al200"), value: "200" },
  { label: t("alertSelect.al300"), value: "300" },
  { label: t("alertSelect.al400"), value: "400" },
  { label: EMPTY_DATA, value: "null" },
];

export const getDigitalStatusOptions = (t: TFunction) => [
  { label: t("pointsStatus.normal"), value: "0" },
  { label: t("pointsStatus.communicationError"), value: "1" },
  { label: t("pointsStatus.startingUp"), value: "2" },
  { label: "ON", value: "3" },
  { label: "OFF", value: "4" },
  { label: t("pointsStatus.abnormal"), value: "5" },
];
