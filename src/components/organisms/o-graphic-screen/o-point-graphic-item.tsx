import { memo, useState } from "react";
import { useNavigate } from "react-router";

import type { GraphicGetPointStatusResponse, GraphicObject } from "@/types";
import type { TFunction } from "i18next";

import { ROUTES } from "@/lib/configs";
import { getFullUrl } from "@/lib/helpers/get-url-helper";
import { useLockSecessionMutations } from "@/services/hooks/use-graphic";

interface PointItemProps {
  obj: GraphicObject;
  status: GraphicGetPointStatusResponse;
  selected: boolean;
  onSelect: () => void;
  t: TFunction;
}
const PointText = memo(
  ({ status, obj }: { status: GraphicGetPointStatusResponse; obj: GraphicObject }) => (
    <div
      className="text-xs text-center whitespace-nowrap"
      style={{
        color: obj.fontColor ?? undefined,
        fontSize: obj.fontSize ?? undefined,
      }}
    >
      <div className="font-semibold">{status.pointName}</div>

      {status.values?.map((v, i) => (
        <div key={i}>{v}</div>
      ))}
    </div>
  ),
);
const PointButtons = memo(
  ({
    status,
    obj,
    onControl,
    onLockSecession,
    onLink,
    t,
  }: {
    status: GraphicGetPointStatusResponse;
    obj: GraphicObject;
    onControl?: () => void;
    onLockSecession?: (type: "lock" | "secession") => void;
    onLink?: () => void;
    t: TFunction;
  }) => {
    const showControl = !!status.controlUrl;

    const showLink = obj.linkId !== null;

    const showSecession = status.secession === 0 || status.secession === 1;

    const showLock = status.lock === 0 || status.lock === 1;

    if (!showControl && !showLink && !showSecession && !showLock) return null;

    return (
      <div className="mt-2 flex flex-col bg-white border shadow rounded text-sm min-w-[120px]">
        {/* CONTROL */}
        {showControl && (
          <button className="px-4 py-2 hover:bg-gray-100 text-left" onClick={onControl}>
            {t("control")}
          </button>
        )}

        {/* SECESSION */}
        {showSecession && (
          <button
            className="px-4 py-2 hover:bg-gray-100 text-left"
            onClick={() => onLockSecession?.("secession")}
          >
            {status.secession === 1 ? t("restore") : t("secession")}
          </button>
        )}

        {showLink && (
          <button className="px-4 py-2 hover:bg-gray-100 text-left" onClick={onLink}>
            {t("selected.link")}
          </button>
        )}

        {/* LOCK */}
        {showLock && (
          <button
            className="px-4 py-2 hover:bg-gray-100 text-left"
            onClick={() => onLockSecession?.("lock")}
          >
            {status.lock === 1 ? t("unlock") : t("lock")}
          </button>
        )}
      </div>
    );
  },
);
export const PointItem = memo(({ obj, status, selected, onSelect, t }: PointItemProps) => {
  const imageUrl = getFullUrl(status.imagePath);

  const navigate = useNavigate();
  const { create } = useLockSecessionMutations();
  const [popupPos, setPopupPos] = useState<{
    x: number;
    y: number;
  } | null>(null);

  const text = <PointText status={status} obj={obj} />;
  const handleOnClick = (type: "lock" | "secession") => {
    let nextStatus: number;

    if (type === "lock") {
      nextStatus = status.lock === 0 ? 1 : 2;
    } else {
      nextStatus = status.secession === 0 ? 3 : 4;
    }

    create({
      graphicId: obj.graphicId,
      graphicObjectId: obj.graphicObjectId,
      status: nextStatus,
    });

    setPopupPos(null);
  };
  const handleOnControl = () => {
    if (status.controlUrl) {
      navigate(status.controlUrl);
    }
    setPopupPos(null);
  };

  const handleOnLink = () => {
    if (obj.linkId) {
      if (obj.linkId === 1) {
        navigate(ROUTES.DASHBOARD.DEMAND_GRAPH.THIRTY_MINUTES);
      } else if (obj.linkId === 2) {
        navigate(ROUTES.DASHBOARD.DEMAND_GRAPH.SIXTY_MINUTES);
      }
    }
    setPopupPos(null);
  };

  const image = (
    <img
      src={imageUrl}
      style={{
        width: obj.width ?? 160,
        height: obj.height ?? 160,
      }}
      className="object-contain flex-shrink-0"
    />
  );

  const renderContent = () => {
    const pos = Number(obj.valuePosition);

    switch (pos) {
      case 4:
        return (
          <div className="flex items-start gap-2">
            {image}
            {text}
          </div>
        );

      case 3:
        return (
          <div className="flex items-start gap-2">
            {text}
            {image}
          </div>
        );

      case 1:
        return (
          <div className="flex flex-col items-start gap-1">
            {text}
            {image}
          </div>
        );

      case 2:
        return (
          <div className="flex flex-col items-start gap-1">
            {image}
            {text}
          </div>
        );

      default:
        return image;
    }
  };

  return (
    <div
      style={{
        position: "absolute",
        left: obj.xpoint,
        top: obj.ypoint,
        zIndex: obj.stackingOrder ?? 0,
      }}
      onClick={(e) => {
        e.stopPropagation();

        setPopupPos({
          x: e.clientX,
          y: e.clientY,
        });

        onSelect();
      }}
    >
      {renderContent()}

      {selected && popupPos && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: "fixed",
            left: popupPos.x,
            top: popupPos.y,
            zIndex: 9999,
          }}
        >
          <PointButtons
            status={status}
            obj={obj}
            onControl={handleOnControl}
            onLockSecession={handleOnClick}
            onLink={handleOnLink}
            t={t}
          />
        </div>
      )}
    </div>
  );
});
