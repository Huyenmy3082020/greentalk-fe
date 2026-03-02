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

    const secessionConfig =
      status.secession === 1
        ? {
            type: "secession",
            text: t("selected.undoDetach"),
          }
        : status.secession === 0
          ? {
              type: "secession",
              text: t("selected.detach"),
            }
          : null;

    if (!showControl && !showLink && !secessionConfig) return null;

    return (
      <div className="flex flex-col bg-white border rounded-md text-sm min-w-[120px]">
        {showControl && (
          <button
            className="px-4 py-2 hover:bg-gray-100 text-left m-1 rounded"
            onClick={() => onControl?.(status.controlUrl)}
          >
            {t("selected.control")}
          </button>
        )}

        {secessionConfig && (
          <button
            className="px-4 py-2 hover:bg-gray-100 text-left m-1 rounded"
            onClick={() => onLockSecession?.("secession")}
          >
            {secessionConfig.text}
          </button>
        )}

        {showLink && (
          <button className="px-4 py-2 hover:bg-gray-100 text-left m-1 rounded" onClick={onLink}>
            {t("selected.link")}
          </button>
        )}
      </div>
    );
  },
);
interface PointGraphicLinkButtonProps {
  onLink: () => void;
  t: (key: string) => string;
}

export const PointGraphicLinkButton = ({ onLink, t }: PointGraphicLinkButtonProps) => {
  return (
    <div className="flex flex-col bg-white border rounded-md text-sm min-w-[120px] shadow-md">
      <button className="px-4 py-2 hover:bg-gray-100 text-left m-1 rounded" onClick={onLink}>
        {t("selected.link")}
      </button>
    </div>
  );
};
