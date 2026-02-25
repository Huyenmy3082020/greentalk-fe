import { memo } from "react";

import type { GraphicGetPointStatusResponse, GraphicObject } from "@/types";
import type { TFunction } from "i18next";

export interface PointGraphicButtonsProps {
  status: GraphicGetPointStatusResponse;
  obj: GraphicObject;
  onControl?: (url: string) => void;
  onLockSecession?: (type: "lock" | "secession") => void;
  onLink?: () => void;
  t: TFunction;
}

export const PointGraphicButtons = memo(
  ({ status, obj, onControl, onLockSecession, onLink, t }: PointGraphicButtonsProps) => {
    const showControl = !!status.controlUrl;

    const showLink = obj.linkId !== null;

    const showSecession = status.secession === 0 || status.secession === 1;

    const showLock = status.lock === 0 || status.lock === 1;

    if (!showControl && !showLink && !showSecession && !showLock) return null;

    return (
      <div className="flex flex-col bg-white border shadow rounded text-sm min-w-[120px]">
        {showControl && (
          <button
            className="px-4 py-2 hover:bg-gray-100 text-left"
            onClick={() => onControl?.(status.controlUrl)}
          >
            {t("selected.control")}
          </button>
        )}

        {showSecession && (
          <button
            className="px-4 py-2 hover:bg-gray-100 text-left"
            onClick={() => onLockSecession?.("secession")}
          >
            {status.secession === 1 ? t("selected.restore") : t("selected.secession")}
          </button>
        )}

        {showLink && (
          <button className="px-4 py-2 hover:bg-gray-100 text-left" onClick={onLink}>
            {t("selected.link")}
          </button>
        )}

        {showLock && (
          <button
            className="px-4 py-2 hover:bg-gray-100 text-left"
            onClick={() => onLockSecession?.("lock")}
          >
            {status.lock === 1 ? t("selected.unlock") : t("selected.lock")}
          </button>
        )}
      </div>
    );
  },
);

PointGraphicButtons.displayName = "PointGraphicButtons";
