import { memo, useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router";

import { OPointDetailIndividualPopupPortal } from "../o-point-detail/o-point-detail-individual-popup-portal";

import { buildPointStatusTextStyle, getPointValueLabel } from "./o-graphic-helper";
import { buildGraphicMenu, GraphicMenu } from "./o-point-graphic-button";

import type { TFunction } from "i18next";

import { ROUTES, serializeUrl } from "@/lib/configs";
import { getFullUrl } from "@/lib/helpers/get-url-helper";
import { useLockSecessionMutations } from "@/services/hooks/use-graphic";
import { GraphicEditMode, type GraphicGetPointStatusResponse, type GraphicObject } from "@/types";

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
        <div className="relative font-bold">{status?.pointName ?? "undefined"}</div>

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
  const navigate = useNavigate();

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

  const hasImage = localStatus.imagePath !== null || localStatus.lockImagePath !== null;

  const imageWidth = hasImage ? (obj.template?.width ?? null) : null;
  const imageHeight = hasImage ? (obj.template?.height ?? null) : null;

  const text = <PointGraphicText status={localStatus} obj={obj} t={t} />;

  const image = finalImageUrl ? (
    <img
      src={finalImageUrl}
      alt=""
      style={{
        ...(imageWidth && { width: imageWidth }),
        ...(imageHeight && { height: imageHeight }),
      }}
      className="shrink-0"
    />
  ) : null;

  const handleOnClick = useCallback(
    async (type: "lock" | "secession") => {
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
          secession: type === "secession" ? (prev.secession === 0 ? 3 : 2) : prev.secession,
        }));
      } catch (e) {
        console.error(e);
      }

      setPopupPos(null);
    },
    [create, localStatus.lock, localStatus.secession, obj.graphicId, obj.graphicObjectId],
  );

  const handleOnControl = useCallback((url: string) => {
    const queryString = url.split("?")[1];
    const params = new URLSearchParams(queryString);

    setPopupInfo({
      pointId: params.get("id") || "",
      pointTypeName: params.get("type") || "",
      trigger: new Date().getTime(),
    });

    setPopupPos(null);
  }, []);

  const handleOnLink = useCallback(() => {
    const numericLinkId = Number(obj.linkId);
    if (Number.isNaN(numericLinkId)) return;

    const routeMap: Record<number, string> = {
      1: ROUTES.DASHBOARD.DEMAND_GRAPH.THIRTY_MINUTES,
      2: ROUTES.DASHBOARD.DEMAND_GRAPH.SIXTY_MINUTES,
      3: ROUTES.DASHBOARD.MANAGEMENT_GRAPH.REAL_TIME,
      4: ROUTES.DASHBOARD.MANAGEMENT_GRAPH.HISTORY,
    };

    if (routeMap[numericLinkId]) {
      navigate(routeMap[numericLinkId]);
    } else {
      const finalLinkId = numericLinkId >= 100000 ? numericLinkId - 100000 : numericLinkId;

      navigate(
        serializeUrl(ROUTES.DASHBOARD.GRAPHIC.VIEW, {
          grid: String(finalLinkId),
        }),
      );
    }

    setPopupPos(null);
  }, [navigate, obj.linkId]);

  const handleClosePopup = useCallback(() => {
    setPopupInfo(null);
  }, []);

  const renderContent = () => {
    if (!image) return text;

    const pos = Number(obj.valuePosition);
    const gap = obj.borderEnable === "1" ? "6px" : "0px";

    switch (pos) {
      case 1:
        return (
          <div className="flex flex-col items-start" style={{ gap }}>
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
          <div className="flex items-start" style={{ gap }}>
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

  const menuItems = useMemo(
    () =>
      buildGraphicMenu(t, {
        type: GraphicEditMode.VIEW,
        status: localStatus,
        obj,
        actions: {
          onControl: handleOnControl,
          onLockSecession: handleOnClick,
          onLink: handleOnLink,
        },
      }),
    [t, localStatus, obj, handleOnClick, handleOnControl, handleOnLink],
  );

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
          <GraphicMenu items={menuItems} />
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
