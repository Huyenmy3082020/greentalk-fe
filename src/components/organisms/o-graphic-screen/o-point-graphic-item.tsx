import { memo, useEffect, useState } from "react";
import { useNavigate } from "react-router";

import { OPointDetailIndividualPopupPortal } from "../o-point-detail/o-point-detail-individual-popup-portal";

import { buildPointStatusTextStyle, getPointValueLabel } from "./o-graphic-helper";
import { PointGraphicButtons } from "./o-point-graphic-button";

import type { GraphicGetPointStatusResponse, GraphicObject } from "@/types";
import type { TFunction } from "i18next";

import { ROUTES, serializeUrl } from "@/lib/configs";
import { getFullUrl } from "@/lib/helpers/get-url-helper";
import { useLockSecessionMutations } from "@/services/hooks/use-graphic";

interface PointItemProps {
  obj: GraphicObject;
  status: GraphicGetPointStatusResponse;
  selected: boolean;
  onSelect: () => void;
  t: TFunction;
}
const PointGraphicText = memo(
  ({
    status,
    obj,
    t,
  }: {
    status: GraphicGetPointStatusResponse;
    obj: GraphicObject;
    t: TFunction;
  }) => {
    const style = buildPointStatusTextStyle(obj);

    return (
      <div style={style}>
        <div className="relative font-bold">{status.pointName}</div>

        {status?.values
          ?.filter((v): v is string => typeof v === "string" && v.includes(":"))
          ?.map((v, i) => {
            const [typeStr, rawValue] = v.split(":");

            const valueType = Number(typeStr?.trim());
            const value = rawValue?.trim();

            if (!value) return null;

            return (
              <div key={i} className="flex gap-1">
                <span>{getPointValueLabel(valueType, t)}:</span>
                <span>{value}</span>
              </div>
            );
          })}
      </div>
    );
  },
);
export const PointGraphicItem = memo(({ obj, status, selected, onSelect, t }: PointItemProps) => {
  const { create } = useLockSecessionMutations();

  const [toggle, setToggle] = useState(false);
  const [popupPos, setPopupPos] = useState<{ x: number; y: number } | null>(null);
  const [popupInfo, setPopupInfo] = useState<{
    pointId: string;
    pointTypeName?: string;
    trigger: number;
  } | null>(null);

  const [localStatus, setLocalStatus] = useState(status);

  useEffect(() => {
    setLocalStatus(status);
  }, [status]);

  useEffect(() => {
    if (!localStatus.lockImagePath) return;
    const interval = setInterval(() => {
      setToggle((prev) => !prev);
    }, 2000);
    return () => clearInterval(interval);
  }, [localStatus.lockImagePath]);

  const mainImageUrl = getFullUrl(localStatus.imagePath);
  const lockImageUrl = getFullUrl(localStatus.lockImagePath);

  const finalImageUrl = toggle && lockImageUrl ? lockImageUrl : mainImageUrl;

  //
  // width/height set only when template has value, to keep original image ratio if template doesn't set width/height
  //
  const hasImage = localStatus.imagePath !== null || localStatus.lockImagePath !== null;
  const imageWidth = hasImage ? (obj.template?.width ?? null) : null;
  const imageHeight = hasImage ? (obj.template?.height ?? null) : null;

  const text = <PointGraphicText status={localStatus} obj={obj} t={t} />;

  const image = finalImageUrl ? (
    <img
      src={finalImageUrl}
      style={{
        ...(imageWidth !== null && { width: imageWidth }),
        ...(imageHeight !== null && { height: imageHeight }),
      }}
      className="flex-shrink-0"
    />
  ) : null;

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
      setLocalStatus((prev) => ({
        ...prev,
        lock: type === "lock" ? (prev.lock === 0 ? 1 : 0) : prev.lock,
        secession: type === "secession" ? (prev.secession === 0 ? 1 : 0) : prev.secession,
      }));
    } catch (e) {
      console.error(e);
    }
    setPopupPos(null);
  };

  const handleOnControl = (url: string) => {
    const queryString = url.split("?")[1];
    const params = new URLSearchParams(queryString);
    setPopupInfo({
      pointId: params.get("id") || "",
      pointTypeName: params.get("type") || "",
      trigger: Date.now(),
    });
    setPopupPos(null);
  };

  const navigate = useNavigate();
  const handleOnLink = () => {
    const linkId = obj.linkId;

    const numericLinkId = Number(linkId);
    if (Number.isNaN(numericLinkId)) return;

    const finalLinkId = numericLinkId >= 100000 ? numericLinkId - 100000 : numericLinkId;

    if (numericLinkId === 1) {
      navigate(ROUTES.DASHBOARD.DEMAND_GRAPH.THIRTY_MINUTES);
    } else if (numericLinkId === 2) {
      navigate(ROUTES.DASHBOARD.DEMAND_GRAPH.SIXTY_MINUTES);
    } else if (numericLinkId === 3) {
      navigate(ROUTES.DASHBOARD.MANAGEMENT_GRAPH.REAL_TIME);
    } else if (numericLinkId === 4) {
      navigate(ROUTES.DASHBOARD.MANAGEMENT_GRAPH.HISTORY);
    } else {
      navigate(
        serializeUrl(ROUTES.DASHBOARD.GRAPHIC.VIEW, {
          grid: String(finalLinkId),
        }),
      );
    }
    setPopupPos(null);
  };

  const handleClosePopup = () => setPopupInfo(null);

  const renderContent = () => {
    if (!image) return text;

    const pos = Number(obj.valuePosition);

    switch (pos) {
      case 1:
        return (
          <div
            className="flex flex-col items-start"
            style={{ gap: obj.borderEnable === "1" ? "6px" : "0px" }}
          >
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
      case 3:
        return (
          <div
            className="flex items-start"
            style={{ gap: obj.borderEnable === "1" ? "6px" : "0px" }}
          >
            {text}
            {image}
          </div>
        );
      case 4:
        return (
          <div className="flex items-start gap-2">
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
        whiteSpace: "nowrap",
      }}
      onClick={(e) => {
        e.stopPropagation();
        setPopupPos({ x: e.clientX, y: e.clientY });
        onSelect();
      }}
    >
      {renderContent()}

      {selected && popupPos && (
        <div
          style={{
            position: "fixed",
            left: popupPos.x,
            top: popupPos.y,
            zIndex: 9999,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <PointGraphicButtons
            status={localStatus}
            obj={obj}
            onControl={handleOnControl}
            onLockSecession={handleOnClick}
            onLink={handleOnLink}
            t={t}
          />
        </div>
      )}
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
