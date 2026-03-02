import { useState, useRef, useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { PointGraphicLinkButton } from "./o-point-graphic-button";

interface LinkableGraphicWrapperProps {
  linkId?: number;
  zIndex?: number;
  top?: number;
  left?: number;
  children: ReactNode;
}
export function LinkableGraphicWrapper({
  linkId,
  zIndex,
  top,
  left,
  children,
}: LinkableGraphicWrapperProps) {
  const { t } = useTranslation("graphic");
  const [showMenu, setShowMenu] = useState(false);
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);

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
    if (!linkId) return;

    setShowMenu(true);
    setMenuPos({
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handleOnLink = () => {};

  return (
    <div
      ref={wrapperRef}
      onClick={handleClick}
      style={{
        position: "absolute",
        zIndex: zIndex ?? 0,
        cursor: linkId ? "pointer" : "default",
        top,
        left,
      }}
    >
      {children}

      {showMenu && linkId && menuPos && (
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
