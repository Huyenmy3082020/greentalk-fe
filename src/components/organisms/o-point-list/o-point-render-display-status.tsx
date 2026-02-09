import { PointRenderCellDisplay } from "./o-point-render-display";

import type { TFunction } from "i18next";

import { TABLE_CONFIG } from "@/lib/configs";
import { PointType, type PointListPage } from "@/types";
function mapFallbackText(value?: number | null, t?: TFunction) {
  switch (value) {
    case 0:
      return t?.("pointsStatus.normal");
    case 1:
      return t?.("pointsStatus.communicationError");
    case 2:
      return t?.("pointsStatus.startingUp");
    default:
      return TABLE_CONFIG.cellEmpty;
  }
}
// check point type is digital
function isDigitalPoint(type?: string): boolean {
  if (!type) return false;

  return type.includes(PointType.DI) || type.includes(PointType.iDI) || type.includes(PointType.DO);
}
/**
 * @description Map point status to i18n
 * @param point - The target point
 * @param t - The translation function
 * @return React.ReactNode
 */

export function mapPointStatusI18n(point: PointListPage, t: TFunction): React.ReactNode {
  if (isDigitalPoint(point.pointTypeName)) {
    return resolveDigitalPointStatus(point, t);
  }

  return (
    <PointRenderCellDisplay
      text={mapFallbackText(point.pointStatus?.value, t) ?? TABLE_CONFIG.cellEmpty}
      color={point.pointStatus?.color}
      backColor={point.pointStatus?.backColor}
    />
  );
}
function resolveDigitalPointStatus(point: PointListPage, t: TFunction): React.ReactNode {
  const mapValueText = (v?: number | null) => {
    if (v === 3) return "ON";
    if (v === 4) return "OFF";
    return t("pointsStatus.abnormal");
  };

  return (
    <div className="flex flex-col gap-1">
      {/* DI / iDI */}
      {point.pointTypeName?.includes(PointType.DI) && (
        <div className="flex items-center gap-1 text-sm">
          <span className="text-foreground">Di:</span>

          <span
            className="px-1 rounded"
            style={{
              color: point.pointStatusDi1?.color || undefined,
              backgroundColor: point.pointStatusDi1?.backColor || undefined,
            }}
          >
            {mapValueText(point.pointStatusDi1?.value)}

            {point.pointTypeName?.includes(PointType.iDI) &&
              `/${mapValueText(point.pointStatusDi2?.value)}`}
          </span>
        </div>
      )}

      {/* DO */}
      {point.pointTypeName?.includes(PointType.DO) && (
        <div className="flex items-center gap-1 text-sm">
          <span className="text-foreground">Do:</span>

          <span
            className="px-1 rounded"
            style={{
              color: point.pointStatusDo?.color || undefined,
              backgroundColor: point.pointStatusDo?.backColor || undefined,
            }}
          >
            {mapValueText(point.pointStatusDo?.value)}
          </span>
        </div>
      )}
    </div>
  );
}
