import { useState, useRef, useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { PointGraphicLinkButton } from "./o-point-graphic-button";

import { ROUTES, serializeUrl } from "@/lib/configs";

interface LinkableGraphicWrapperProps {
  linkId?: number;
  zIndex?: number;
  top?: number;
  left?: number;
  isStatic?: boolean;
  children: ReactNode;
}
export function LinkableGraphicWrapper({
  linkId,
  zIndex,
  top,
  left,
  isStatic = false,
  children,
}: LinkableGraphicWrapperProps) {
  const { t } = useTranslation("graphic");
  const [showMenu, setShowMenu] = useState(false);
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
    if (linkId === null) return;

    setShowMenu(true);
    setMenuPos({
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handleOnLink = () => {
    if (linkId === null) return;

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

    setShowMenu(false);
  };

  return (
    <div
      ref={wrapperRef}
      onClick={handleClick}
      style={{
        ...(isStatic
          ? {}
          : {
              position: "absolute",
              top,
              left,
            }),
        zIndex: zIndex ?? 0,
        cursor: linkId !== null && linkId !== undefined ? "pointer" : "default",
      }}
    >
      {children}

      {showMenu && linkId !== null && linkId !== undefined && menuPos && (
        <div
          style={{
            position: "fixed",
            top: menuPos.y,
            left: menuPos.x,
            zIndex: 9999,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <PointGraphicLinkButton onLink={handleOnLink} t={t} />
        </div>
      )}
    </div>
  );
}
