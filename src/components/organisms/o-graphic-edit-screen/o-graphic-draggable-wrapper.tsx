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

export function DraggableWrapper({ x, y, zIndex, onDragEnd, children }: DraggableWrapperProps) {
  const ref = useRef<HTMLDivElement>(null);

  const [position, setPosition] = useState({ x, y });

  const draggingRef = useRef(false);
  const offsetRef = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;

    const target = e.target as HTMLElement;
    const interactive = target.closest(
      'button, input, textarea, select, option, [role="dialog"], [data-no-drag="true"]',
    );
    if (interactive) return;

    draggingRef.current = true;
    movedRef.current = false;

    offsetRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!draggingRef.current) return;

    const element = ref.current;
    if (!element) return;

    movedRef.current = true;

    let newX = e.clientX - offsetRef.current.x;
    let newY = e.clientY - offsetRef.current.y;

    const maxX = Math.max(0, CANVAS_WIDTH - element.offsetWidth);
    const maxY = Math.max(0, CANVAS_HEIGHT - element.offsetHeight);

    newX = Math.max(0, Math.min(newX, maxX));
    newY = Math.max(0, Math.min(newY, maxY));

    setPosition((prev) => {
      if (prev.x === newX && prev.y === newY) return prev;
      return { x: newX, y: newY };
    });
  }, []);

  const handleMouseUp = useCallback(() => {
    if (!draggingRef.current) return;

    draggingRef.current = false;

    if (movedRef.current) {
      onDragEnd?.(position.x, position.y);
    }
  }, [onDragEnd, position.x, position.y]);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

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
      onClick={handleClick}
      style={{
        position: "absolute",
        left: position.x,
        top: position.y,
        zIndex,
        cursor: "move",
        userSelect: "none",
      }}
    >
      {children}
    </div>
  );
}
