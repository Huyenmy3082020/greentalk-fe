import { PointRenderCellDisplay } from "./o-point-render-display";

import type { TFunction } from "i18next";

import { Body2 } from "@/components/atoms/a-typography";
import { TABLE_CONFIG } from "@/lib/configs";
import { EMPTY_DATA } from "@/lib/constants";
import { PointType, type PointListPage } from "@/types";

/* ================= Helpers ================= */

const mapFallbackText = (value?: number | null, t?: TFunction) => {
  switch (value) {
    case 0:
      return t?.("pointsStatus.normal");
    case 1:
      return t?.("pointsStatus.communicationError");
    case 2:
      return t?.("pointsStatus.startingUp");
    case null:
      return EMPTY_DATA;
    default:
      return TABLE_CONFIG.cellEmpty;
  }
};

const mapDigitalValueText = (v?: number | null, t?: TFunction) => {
  if (v === 3) return "ON";
  if (v === 4) return "OFF";
  return t?.("pointsStatus.abnormal");
};

const isDigitalPoint = (type?: string) =>
  !!type &&
  (type === PointType.DI ||
    type === PointType.iDI ||
    type === PointType.DO ||
    type === PointType.DI_IDI ||
    type === PointType.DI_DO_IDI);

type StatusBadgeProps = {
  label: string;
  value?: number | null;
  color?: string | null;
  backColor?: string | null;
  extraText?: string;
  t: TFunction;
};

const StatusBadgePointType = ({
  label,
  value,
  color,
  backColor,
  extraText,
  t,
}: StatusBadgeProps) => {
  return (
    <div className="flex items-center gap-1 text-sm">
      <span className="text-foreground">{label}:</span>
      <span
        className="px-1 rounded"
        style={{
          color: color || undefined,
          backgroundColor: backColor || undefined,
        }}
      >
        {mapDigitalValueText(value, t)}
        {extraText}
      </span>
    </div>
  );
};

export function mapPointStatusI18n(point: PointListPage, t: TFunction): React.ReactNode {
  if (!isDigitalPoint(point.pointTypeName)) {
    return (
      <PointRenderCellDisplay
        text={mapFallbackText(point.pointStatus?.value, t)}
        color={point.pointStatus?.color}
        backColor={point.pointStatus?.backColor}
      />
    );
  }

  return resolveDigitalPointStatus(point, t);
}
export function getPointStatusText(point: PointListPage, t: TFunction): string {
  if (!isDigitalPoint(point.pointTypeName)) {
    return mapFallbackText(point.pointStatus?.value, t) ?? "";
  }

  return resolveDigitalPointStatusText(point, t);
}
function resolveDigitalPointStatusText(point: PointListPage, t: TFunction): string {
  const type = point.pointTypeName ?? "";

  // DI
  if (type === PointType.DI) {
    const di1 = mapDigitalValueText(point.pointStatusDi1?.value, t);

    const hasIDI = type.includes(PointType.iDI);
    if (hasIDI) {
      const di2 = mapDigitalValueText(point.pointStatusDi2?.value, t);
      return `${di1}/${di2}`;
    }

    return di1 ?? "";
  }

  // DO
  if (type === PointType.DO) {
    return mapDigitalValueText(point.pointStatusDo?.value, t) ?? "";
  }

  // DI_IDI
  if (type === PointType.DI_IDI) {
    return mapDigitalValueText(point.pointStatusDi1?.value, t) ?? "";
  }

  // iDI (empty)
  if (type === PointType.iDI) {
    return EMPTY_DATA;
  }

  // DI_DO_IDI
  if (type === PointType.DI_DO_IDI) {
    const di1 = mapDigitalValueText(point.pointStatusDi1?.value, t);
    const di2 = mapDigitalValueText(point.pointStatusDi2?.value, t);
    const doVal = mapDigitalValueText(point.pointStatusDo?.value, t);

    return `${di1}/${di2} ${doVal}`;
  }

  return "";
}
function resolveDigitalPointStatus(point: PointListPage, t: TFunction): React.ReactNode {
  const type = point.pointTypeName ?? "";

  return (
    <div className="flex flex-col gap-1">
      {/* DI */}
      {type === PointType.DI && (
        <StatusBadgePointType
          label="Di"
          value={point.pointStatusDi1?.value}
          color={point.pointStatusDi1?.color}
          backColor={point.pointStatusDi1?.backColor}
          extraText={
            type.includes(PointType.iDI)
              ? `/${mapDigitalValueText(point.pointStatusDi2?.value, t)}`
              : undefined
          }
          t={t}
        />
      )}
      {/* DO */}
      {type === PointType.DO && (
        <StatusBadgePointType
          label="Do"
          value={point.pointStatusDo?.value}
          color={point.pointStatusDo?.color}
          backColor={point.pointStatusDo?.backColor}
          t={t}
        />
      )}
      {/* DI_IDT */}
      {type === PointType.DI_IDI && (
        <StatusBadgePointType
          label="Di"
          value={point.pointStatusDi1?.value}
          color={point.pointStatusDi1?.color}
          backColor={point.pointStatusDi1?.backColor}
          t={t}
        />
      )}
      {/* DI_IDT */}
      {type === PointType.iDI && <Body2>{EMPTY_DATA}</Body2>}{" "}
      {type === PointType.DI_DO_IDI && (
        <>
          {/* DI */}
          <StatusBadgePointType
            label="Di"
            value={point.pointStatusDi1?.value}
            color={point.pointStatusDi1?.color}
            backColor={point.pointStatusDi1?.backColor}
            t={t}
            extraText={`/${mapDigitalValueText(point.pointStatusDi2?.value, t)}`}
          />
          {/* DO */}
          <StatusBadgePointType
            label="Do"
            value={point.pointStatusDo?.value}
            color={point.pointStatusDo?.color}
            backColor={point.pointStatusDo?.backColor}
            t={t}
          />
        </>
      )}
    </div>
  );
}
