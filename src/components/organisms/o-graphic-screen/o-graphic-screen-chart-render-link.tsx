"use client";

import { useState, useRef, useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import {
  BackgroundImageModal,
  GraphModal,
  ImageModal,
  PointModal,
  TextModal,
} from "../o-graphic-screen-popup";
import { ScrollTextModal } from "../o-graphic-screen-popup/o-graphic-screen-popup-scorll";

import { buildGraphicMenu, GraphicMenu } from "./o-point-graphic-button";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog";
import { ROUTES, serializeUrl } from "@/lib/configs";
import {
  useDeleteGraphicItemMutation,
  useGraphicUpdateStackOrderMutation,
} from "@/services/hooks/use-graphic";
import {
  GraphicBringRequest,
  GraphicItemType,
  GraphicPopupType,
  type GraphicEditModeType,
  type GraphicObject,
} from "@/types";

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
  const navigate = useNavigate();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startPosRef = useRef({ x: 0, y: 0 });

  const [showMenu, setShowMenu] = useState(false);
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);

  /* ---------------- popup state ---------------- */

  const [openBackgroundPopup, setOpenBackgroundPopup] = useState(false);
  const [openTextPopup, setOpenTextPopup] = useState(false);
  const [openScrollTextPopup, setOpenScrollTextPopup] = useState(false);
  const [openGraphPopup, setOpenGraphPopup] = useState(false);
  const [openImagePopup, setOpenImagePopup] = useState(false);
  const [openPointMonitorPopup, setOpenPointMonitorPopup] = useState(false);

  const [editingObject, setEditingObject] = useState<GraphicObject | null>(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [deletingObject, setDeletingObject] = useState<GraphicObject | null>(null);
  /* ---------------- click outside ---------------- */
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;

      const clickedInsideWrapper = wrapperRef.current?.contains(target);
      const clickedInsideMenu = menuRef.current?.contains(target);

      if (!clickedInsideWrapper && !clickedInsideMenu) {
        setShowMenu(false);
        setMenuPos(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ---------------- menu click ---------------- */

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (isDraggingRef.current) return;

    setShowMenu(true);
    setMenuPos({
      x: e.clientX,
      y: e.clientY,
    });
  };

  /* ---------------- link navigation ---------------- */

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

  /* ---------------- API ---------------- */

  const { deleteGraphicItem } = useDeleteGraphicItemMutation();
  const { updateStackOrder } = useGraphicUpdateStackOrderMutation();

  /* ---------------- EDIT ---------------- */

  const handleEdit = (obj?: GraphicObject) => {
    if (!obj) return;

    setEditingObject(obj);

    switch (obj.graphicItemId) {
      case GraphicItemType.BACKGROUND_IMAGE:
        setOpenBackgroundPopup(true);
        break;

      case GraphicItemType.STATIC_TEXT:
        setOpenTextPopup(true);
        break;

      case GraphicItemType.SCROLL_TEXT:
        setOpenScrollTextPopup(true);
        break;

      case GraphicItemType.GRAPH:
        setOpenGraphPopup(true);
        break;

      case GraphicItemType.IMAGE:
        setOpenImagePopup(true);
        break;

      case GraphicItemType.POINT_MONITOR:
        setOpenPointMonitorPopup(true);
        break;

      default:
        console.warn("Unknown graphicItemId:", obj.graphicItemId);
    }

    setShowMenu(false);
  };

  /* ---------------- DELETE ---------------- */
  const handleDelete = (obj?: GraphicObject) => {
    if (!obj) return;

    setDeletingObject(obj);
    setOpenDeleteDialog(true);
    setShowMenu(false);
  };
  const handleConfirmDelete = () => {
    if (!deletingObject) return;

    deleteGraphicItem({
      graphicId: deletingObject.graphicId ?? 0,
      graphicObjectId: deletingObject.graphicObjectId ?? 0,
    });

    setOpenDeleteDialog(false);
    setDeletingObject(null);
  };
  /* ---------------- Z-INDEX ---------------- */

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

  /* ---------------- MENU ---------------- */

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

  /* ---------------- drag detect ---------------- */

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
    <>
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

        {showMenu &&
          menuPos &&
          createPortal(
            <div
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 2147483647,
                pointerEvents: "none",
              }}
            >
              <div
                ref={menuRef}
                style={{
                  position: "absolute",
                  top: menuPos.y,
                  left: menuPos.x,
                  pointerEvents: "auto",
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <GraphicMenu items={menuItems} />
              </div>
            </div>,
            document.body,
          )}
      </div>

      <BackgroundImageModal
        open={openBackgroundPopup}
        onClose={() => setOpenBackgroundPopup(false)}
        graphicId={editingObject?.graphicId ?? 0}
        type={GraphicPopupType.EDIT}
        obj={editingObject ?? undefined}
        t={t}
      />

      <TextModal
        open={openTextPopup}
        onClose={() => setOpenTextPopup(false)}
        graphicId={editingObject?.graphicId ?? 0}
        type={GraphicPopupType.EDIT}
        obj={editingObject ?? undefined}
        t={t}
      />

      <ScrollTextModal
        open={openScrollTextPopup}
        onClose={() => setOpenScrollTextPopup(false)}
        graphicId={editingObject?.graphicId ?? 0}
        type={GraphicPopupType.EDIT}
        obj={editingObject ?? undefined}
        t={t}
      />

      <GraphModal
        open={openGraphPopup}
        onClose={() => setOpenGraphPopup(false)}
        graphicId={editingObject?.graphicId ?? 0}
        type={GraphicPopupType.EDIT}
        obj={editingObject ?? undefined}
      />

      <ImageModal
        open={openImagePopup}
        onClose={() => setOpenImagePopup(false)}
        graphicId={editingObject?.graphicId ?? 0}
        type={GraphicPopupType.EDIT}
        obj={editingObject ?? undefined}
        t={t}
      />

      <PointModal
        open={openPointMonitorPopup}
        onClose={() => setOpenPointMonitorPopup(false)}
        graphicId={editingObject?.graphicId ?? 0}
        type={GraphicPopupType.EDIT}
        obj={editingObject ?? undefined}
        t={t}
      />

      <MConfirmDeleteDialog
        open={openDeleteDialog}
        onOpenChange={(open) => {
          setOpenDeleteDialog(open);
          if (!open) setDeletingObject(null);
        }}
        onDelete={handleConfirmDelete}
        isLoading={false}
      />
    </>
  );
}
