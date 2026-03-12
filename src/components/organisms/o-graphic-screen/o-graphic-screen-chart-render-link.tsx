import { useState, useRef, useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { buildGraphicMenu, GraphicMenu } from "./o-point-graphic-button";

import { ROUTES, serializeUrl } from "@/lib/configs";
import {
  useDeleteGraphicItemMutation,
  useGraphicUpdateStackOrderMutation,
} from "@/services/hooks/use-graphic";
import { GraphicBringRequest, type GraphicEditModeType, type GraphicObject } from "@/types";

interface LinkableGraphicWrapperProps {
  obj?: GraphicObject;
  zIndex?: number;
  children: ReactNode;
  type?: GraphicEditModeType;
}
export function LinkableGraphicWrapper({
  obj,
  zIndex,
  children,
  type,
}: LinkableGraphicWrapperProps) {
  const { t } = useTranslation("graphic");
  const [showMenu, setShowMenu] = useState(false);
  const isDraggingRef = useRef(false);
  const startPosRef = useRef({ x: 0, y: 0 });
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) {
        setShowMenu(false);
        setMenuPos(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (isDraggingRef.current) return;

    setShowMenu(true);
    setMenuPos({
      x: e.clientX,
      y: e.clientY,
    });
  };
  const handleOnLink = () => {
    if (obj?.linkId === null) return;

    const numericLinkId = Number(obj?.linkId);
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

    setShowMenu(false);
  };

  const { deleteGraphicItem } = useDeleteGraphicItemMutation();
  const { updateStackOrder } = useGraphicUpdateStackOrderMutation();
  const handleEdit = () => {
    console.log("edit object");
  };

  const handleDelete = (obj?: GraphicObject) => {
    deleteGraphicItem({
      graphicId: obj?.graphicId ?? 0,
      graphicObjectId: obj?.graphicObjectId ?? 0,
    });
  };

  const handleBringForward = (obj?: GraphicObject) => {
    updateStackOrder({
      graphicId: obj?.graphicId ?? 0,
      graphicObjectId: obj?.graphicObjectId ?? 0,
      bring: GraphicBringRequest.BRING_FORWARD,
    });
  };

  const handleBringToFront = () => {
    updateStackOrder({
      graphicId: obj?.graphicId ?? 0,
      graphicObjectId: obj?.graphicObjectId ?? 0,
      bring: GraphicBringRequest.BRING_TO_FRONT,
    });
  };

  const handleSendBackward = () => {
    updateStackOrder({
      graphicId: obj?.graphicId ?? 0,
      graphicObjectId: obj?.graphicObjectId ?? 0,
      bring: GraphicBringRequest.SEND_BACKWARD,
    });
  };

  const handleSendToBack = () => {
    updateStackOrder({
      graphicId: obj?.graphicId ?? 0,
      graphicObjectId: obj?.graphicObjectId ?? 0,
      bring: GraphicBringRequest.SEND_TO_BACK,
    });
  };
  const menuItems = buildGraphicMenu(t, {
    type,
    obj: obj,
    actions: {
      onEdit: handleEdit,
      onDelete: handleDelete,
      onBringForward: handleBringForward,
      onBringToFront: handleBringToFront,
      onSendBackward: handleSendBackward,
      onSendToBack: handleSendToBack,
      onLink: handleOnLink,
    },
  });
  const handleMouseMove = (e: React.MouseEvent) => {
    const dx = Math.abs(e.clientX - startPosRef.current.x);
    const dy = Math.abs(e.clientY - startPosRef.current.y);

    if (dx > 3 || dy > 3) {
      isDraggingRef.current = true;
    }
  };
  const handleMouseDown = (e: React.MouseEvent) => {
    startPosRef.current = {
      x: e.clientX,
      y: e.clientY,
    };
    isDraggingRef.current = false;
  };
  return (
    <div
      ref={wrapperRef}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      style={{
        zIndex: zIndex ?? 0,
        cursor: obj?.linkId ? "pointer" : "default",
      }}
    >
      {children}

      {showMenu && menuPos && (
        <div
          style={{
            position: "fixed",
            top: menuPos.y,
            left: menuPos.x,
            zIndex: 9999,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <GraphicMenu items={menuItems} />
        </div>
      )}
    </div>
  );
}
