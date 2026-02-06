import { TABLE_CONFIG } from "../../../lib/configs/table";

import type { TFunction } from "i18next";

import { PointType, type PointCellDisplay, type PointListPage } from "@/types";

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
  if (value === null) return t("alerts.noAlert");

  switch (value) {
    case 0:
      return TABLE_CONFIG.cellEmpty;

    case 1:
      return t("alerts.normal");

    case 2:
      return t("alerts.abnormal");

    case 3:
      return t("alerts.alarm");

    case 4:
      return t("alerts.idi00");

    case 5:
      return t("alerts.idi0null");

    case 6:
      return t("alerts.idi10");

    case 7:
      return t("alerts.idi1null");

    case 8:
      return t("alerts.idi11");

    case 9:
      return t("alerts.idi001");

    case 10:
      return t("alerts.idi0null1");

    case 100:
      return t("alerts.al100");

    case 200:
      return t("alerts.al200");

    case 300:
      return t("alerts.al300");

    case 400:
      return t("alerts.al400");

    default:
      return TABLE_CONFIG.cellEmpty;
  }
}

// check point type is digital
function isDigitalPoint(type?: string): boolean {
  if (!type) return false;

  return type.includes(PointType.DI) || type.includes(PointType.iDI) || type.includes(PointType.DO);
}

export function mapPointStatusI18n(point: PointListPage, t: TFunction): PointCellDisplay {
  if (isDigitalPoint(point.pointTypeName)) {
    return (
      resolveDigitalPointStatus(point, t) ?? {
        text: TABLE_CONFIG.cellEmpty,
      }
    );
  }
  switch (point?.pointStatus?.value) {
    case 0:
      return { text: t("pointsStatus.normal") };

    case 1:
      return { text: t("pointsStatus.communicationError") };

    case 2:
      return { text: t("pointsStatus.startingUp") };

    default:
      return { text: TABLE_CONFIG.cellEmpty };
  }
}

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
 */ function resolveDigitalPointStatus(point: PointListPage, t: TFunction): PointCellDisplay {
  const mapValueText = (v?: number | null) => {
    if (v === 3) return "ON";
    if (v === 4) return "OFF";
    return t("pointsStatus.abnormal");
  };

  const parts: string[] = [];
  let color: string | undefined;
  let backColor: string | undefined;

  if (point.pointTypeName?.includes(PointType.DI)) {
    const di = point.pointStatusDi1;
    const idi = point.pointStatusDi2;

    const diText = mapValueText(di?.value);
    const idiText = point.pointTypeName?.includes(PointType.iDI)
      ? `/${mapValueText(idi?.value)}`
      : "";

    parts.push(`Di: ${diText}${idiText}`);

    color = di?.color;
    backColor = di?.backColor || undefined;
  }

  if (point.pointTypeName?.includes(PointType.DO)) {
    const s = point.pointStatusDo;

    parts.push(`Do: ${mapValueText(s?.value)}`);

    if (!color) color = s?.color;
    if (!backColor) backColor = s?.backColor || undefined;
  }

  return {
    text: parts.join("\n"),
    color,
    backColor,
  };
}

export const getAlertOptions = (t: TFunction) => [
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
];

export const getDigitalStatusOptions = (t: TFunction) => [
  { label: t("pointsStatus.normal"), value: "0" },
  { label: t("pointsStatus.communicationError"), value: "1" },
  { label: t("pointsStatus.startingUp"), value: "2" },
  { label: "ON", value: "3" },
  { label: "OFF", value: "4" },
  { label: t("pointsStatus.abnormal"), value: "5" },
];
