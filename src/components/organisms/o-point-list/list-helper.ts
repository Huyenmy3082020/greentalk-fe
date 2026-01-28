import { TABLE_CONFIG } from "../../../lib/configs/table";
import { UserRole } from "../../../lib/constants";

import type { TFunction } from "i18next";

import { PointTypes, type PointCellDisplay, type PointListPage } from "@/types";

export function mapPointLockI18n(point: PointListPage, t: TFunction): string {
  if (point.pointType === PointTypes.PI) return TABLE_CONFIG.cellEmpty;

  return point?.operationLock?.pointOperationLock === 1
    ? t("lock.locking")
    : TABLE_CONFIG.cellEmpty;
}

export function mapPointSecessionI18n(point: PointListPage, t: TFunction): string {
  if (point?.pointSecession?.pointSecession === 0) {
    return t("secession.disconnected");
  } else {
    return TABLE_CONFIG.cellEmpty;
  }
}

export function mapAlertLevelI18n(value: number | null, t: TFunction): string {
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

  return type.includes("Di") || type.includes("iDi") || type.includes("Do");
}

export function mapPointStatusI18n(point: PointListPage, t: TFunction): PointCellDisplay {
  if (isDigitalPoint(point.pointType)) {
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
export function canShowDoControlIcon(point: PointListPage, user: any): boolean {
  if (!point.pointType?.includes("Do")) {
    return false;
  }

  const hasPermission =
    user?.user?.userType === UserRole.ADMINISTRATOR || user?.user?.userType === UserRole.SUPER_USER;

  if (!hasPermission) {
    return false;
  }

  if (point.pointSecession?.pointSecession !== 0) {
    return false;
  }
  if (point?.pointStatus?.value === 0) {
    return false;
  }

  if (point?.analogValue !== null && point?.analogValue !== 0) {
    return false;
  }

  if (point.pointDummy !== "0") {
    return false;
  }

  if (point?.operationLock?.pointOperationLock !== 0) {
    return false;
  }

  return true;
}

export function canShowAnalogControlIcon(point: PointListPage, user: any): boolean {
  if (
    point.pointType !== PointTypes.AI &&
    point.pointType !== PointTypes.AO &&
    point.pointType !== PointTypes.AI_ENUM &&
    point.pointType !== PointTypes.AO_ENUM
  ) {
    return false;
  }

  // check permission
  const hasPermission =
    user?.user?.userType === UserRole.ADMINISTRATOR || user?.user?.userType === UserRole.SUPER_USER;

  if (!hasPermission) {
    return false;
  }

  // check secession
  if (point.pointSecession?.pointSecession !== 0) {
    return false;
  }

  // check status
  if (point.pointStatus?.value === 0) {
    return false;
  }

  // check value
  if (point.analogValue !== 0) {
    return false;
  }
  if (point.pointDummy !== "0") {
    return false;
  }

  // check lock
  if (point.operationLock?.pointOperationLock !== 0) {
    return false;
  }

  return true;
}
const pickColor = (v?: string | null): string | undefined => {
  if (!v) return undefined; // null, "", undefined
  return v;
};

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
function resolveDigitalPointStatus(point: PointListPage, t: TFunction): PointCellDisplay {
  const type = point.pointType?.toLowerCase();

  const mapValueText = (v?: number | null) => {
    if (v === 3) return "ON";
    if (v === 4) return "OFF";
    return t("pointsStatus.abnormal");
  };

  const parts: string[] = [];
  let color: string | undefined;
  let backColor: string | undefined;

  // ===== DI =====
  if (type?.includes("di")) {
    const s = point.pointStatusDi1;

    parts.push(`DI: ${mapValueText(s?.value)}`);

    if (!color) color = pickColor(s?.color);
    if (!backColor) backColor = pickColor(s?.backColor);
  }

  // ===== iDI =====
  if (type?.includes("idi")) {
    const s = point.pointStatusDi2;

    parts.push(`iDI: ${mapValueText(s?.value)}`);

    if (!color) color = pickColor(s?.color);
    if (!backColor) backColor = pickColor(s?.backColor);
  }

  // ===== DO =====
  if (type?.includes("do")) {
    const s = point.pointStatusDo;

    parts.push(`DO: ${mapValueText(s?.value)}`);

    if (!color) color = pickColor(s?.color);
    if (!backColor) backColor = pickColor(s?.backColor);
  }

  return {
    text: parts.join(", "),
    color,
    backColor,
  };
}

export const getAlertOptions = (t: TFunction) => [
  { label: t("alerts.normal"), value: "1" },
  { label: t("alerts.abnormal"), value: "2" },
  { label: t("alerts.alarm"), value: "3" },

  { label: t("alerts.idi00"), value: "4" },
  { label: t("alerts.idi0null"), value: "5" },
  { label: t("alerts.idi10"), value: "6" },
  { label: t("alerts.idi1null"), value: "7" },
  { label: t("alerts.idi11"), value: "8" },
  { label: t("alerts.idi001"), value: "9" },
  { label: t("alerts.idi0null1"), value: "10" },

  { label: t("alerts.al100"), value: "100" },
  { label: t("alerts.al200"), value: "200" },
  { label: t("alerts.al300"), value: "300" },
  { label: t("alerts.al400"), value: "400" },
];

export const getDigitalStatusOptions = (t: TFunction) => [
  { label: t("pointsStatus.normal"), value: "0" },
  { label: t("pointsStatus.communicationError"), value: "1" },
  { label: t("pointsStatus.startingUp"), value: "2" },
  { label: t("pointsStatus.onl"), value: "3" },
  { label: t("pointsStatus.off"), value: "4" },
  { label: t("pointsStatus.abnormal"), value: "5" },
];
