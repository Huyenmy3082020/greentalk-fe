import React, { useRef, useState, useCallback, useEffect } from "react";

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
  const positionRef = useRef({ x, y });

  const draggingRef = useRef(false);
  const offsetRef = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);

  // Sync props -> state
  useEffect(() => {
    if (x !== positionRef.current.x || y !== positionRef.current.y) {
      const newPos = { x, y };
      positionRef.current = newPos;
    }
  }, [x, y]);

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
      x: e.clientX - positionRef.current.x,
      y: e.clientY - positionRef.current.y,
    };
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!draggingRef.current) return;

    movedRef.current = true;

    const newX = e.clientX - offsetRef.current.x;
    const newY = e.clientY - offsetRef.current.y;

    const newPos = { x: newX, y: newY };

    positionRef.current = newPos;
    setPosition(newPos);
  }, []);

  const handleMouseUp = useCallback(() => {
    if (!draggingRef.current) return;

    draggingRef.current = false;

    if (movedRef.current) {
      const { x, y } = positionRef.current;
      onDragEnd?.(x, y);
    }
  }, [onDragEnd]);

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
