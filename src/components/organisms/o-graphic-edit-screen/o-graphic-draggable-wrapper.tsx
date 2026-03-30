import React, { useRef, useState, useCallback, useEffect } from "react";

const CANVAS_WIDTH = 1600;
const CANVAS_HEIGHT = 740;

interface DraggableWrapperProps {
  x: number;
  y: number;
  zIndex?: number;
  onDragEnd?: (x: number, y: number) => void;
  children: React.ReactNode;
}

export function OGraphicDraggableWrapper({
  x,
  y,
  zIndex,
  onDragEnd,
  children,
}: DraggableWrapperProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x, y });

  const draggingRef = useRef(false);
  const offsetRef = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);
  const positionRef = useRef({ x, y }); // track latest position for touch end

  const clampPosition = (rawX: number, rawY: number) => {
    const element = ref.current;
    const maxX = element ? Math.max(0, CANVAS_WIDTH - element.offsetWidth) : CANVAS_WIDTH;
    const maxY = element ? Math.max(0, CANVAS_HEIGHT - element.offsetHeight) : CANVAS_HEIGHT;
    return {
      x: Math.max(0, Math.min(rawX, maxX)),
      y: Math.max(0, Math.min(rawY, maxY)),
    };
  };

  // ─── Mouse events ───────────────────────────────────────────
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (
      target.closest(
        'button, input, textarea, select, option, [role="dialog"], [data-no-drag="true"]',
      )
    )
      return;

    draggingRef.current = true;
    movedRef.current = false;
    offsetRef.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!draggingRef.current) return;
    movedRef.current = true;
    const clamped = clampPosition(e.clientX - offsetRef.current.x, e.clientY - offsetRef.current.y);
    positionRef.current = clamped;
    setPosition((prev) => (prev.x === clamped.x && prev.y === clamped.y ? prev : clamped));
  }, []);

  const handleMouseUp = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (movedRef.current) onDragEnd?.(positionRef.current.x, positionRef.current.y);
  }, [onDragEnd]);

  // ─── Touch events ────────────────────────────────────────────
  const handleTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement;
    if (
      target.closest(
        'button, input, textarea, select, option, [role="dialog"], [data-no-drag="true"]',
      )
    )
      return;

    const touch = e.touches[0];
    draggingRef.current = true;
    movedRef.current = false;
    offsetRef.current = { x: touch.clientX - position.x, y: touch.clientY - position.y };
  };

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!draggingRef.current) return;
    e.preventDefault();
    movedRef.current = true;
    const touch = e.touches[0];
    const clamped = clampPosition(
      touch.clientX - offsetRef.current.x,
      touch.clientY - offsetRef.current.y,
    );
    positionRef.current = clamped;
    setPosition((prev) => (prev.x === clamped.x && prev.y === clamped.y ? prev : clamped));
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (movedRef.current) onDragEnd?.(positionRef.current.x, positionRef.current.y);
  }, [onDragEnd]);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  const handleClick = (e: React.MouseEvent) => {
    if (movedRef.current) {
      e.stopPropagation();
      e.preventDefault();
      movedRef.current = false;
    }
  };

  return (
    <div
      ref={ref}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      onClick={handleClick}
      style={{
        position: "absolute",
        left: position.x,
        top: position.y,
        zIndex,
        cursor: "move",
        userSelect: "none",
        touchAction: "none",
      }}
    >
      {children}
    </div>
  );
}
