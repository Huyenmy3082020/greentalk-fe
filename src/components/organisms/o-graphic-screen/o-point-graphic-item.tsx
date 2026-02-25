import React, { memo, useState } from "react";
import { useNavigate } from "react-router";

import { OPointDetailIndividualPopupPortal } from "../o-point-detail/o-point-detail-individual-popup-portal";

import { PointGraphicButtons } from "./o-point-graphic-button";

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

export const PointGraphicItem = memo(({ obj, status, selected, onSelect, t }: PointItemProps) => {
  const imageUrl = getFullUrl(status.imagePath);

  const navigate = useNavigate();
  const { create } = useLockSecessionMutations();
  const [popupPos, setPopupPos] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [popupInfo, setPopupInfo] = React.useState<{
    pointId: string;
    pointTypeName?: string;
    trigger: number;
  } | null>(null);
  const [localStatus, setLocalStatus] = useState(status);
  const text = <PointText status={status} obj={obj} />;
  const handleOnClick = async (type: "lock" | "secession") => {
    let nextStatus: number;

    if (type === "lock") {
      nextStatus = localStatus.lock === 0 ? 1 : 0;
    } else {
      nextStatus = localStatus.secession === 0 ? 3 : 2;
    }

    try {
      await create({
        graphicId: obj.graphicId,
        graphicObjectId: obj.graphicObjectId,
        status: nextStatus,
      });

      if (type === "lock") {
        setLocalStatus((prev) => ({
          ...prev,
          lock: prev.lock === 0 ? 1 : 0,
        }));
      } else {
        setLocalStatus((prev) => ({
          ...prev,
          secession: prev.secession === 0 ? 1 : 0,
        }));
      }
    } catch (e) {
      console.error(e);
    }

    setPopupPos(null);
  };

  const handleOnControl = (url: string) => {
    const queryString = url.split("?")[1];
    const params = new URLSearchParams(queryString);
    const id = params.get("id");
    const type = params.get("type");
    setPopupInfo({
      pointId: id || "",
      pointTypeName: type || "",
      trigger: Date.now(),
    });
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
  const handleClosePopup = () => {
    setPopupInfo(null);
  };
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
          <PointGraphicButtons
            status={status}
            obj={obj}
            onControl={handleOnControl}
            onLockSecession={handleOnClick}
            onLink={handleOnLink}
            t={t}
          />
        </div>
      )}{" "}
      {popupInfo && (
        <OPointDetailIndividualPopupPortal
          pointId={popupInfo.pointId}
          type={popupInfo.pointTypeName || ""}
          trigger={popupInfo.trigger}
          onClose={handleClosePopup}
        />
      )}
    </div>
  );
});
