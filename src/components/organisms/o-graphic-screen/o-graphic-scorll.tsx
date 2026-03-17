import { useEffect, useRef, useState } from "react";

import { BuildTextStyle } from "./o-graphic-helper";
import { LinkableGraphicWrapper } from "./o-graphic-screen-chart-render-link";

import type { GraphicEditModeType, TextGraphicItem } from "@/types";

export function ScrollText({ data, mode }: { data: TextGraphicItem; mode?: GraphicEditModeType }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [duration, setDuration] = useState(5);

  useEffect(() => {
    const updateAnimation = () => {
      const containerWidth = containerRef.current?.offsetWidth ?? 0;
      const textWidth = textRef.current?.scrollWidth ?? 0;

      const scrollStart = containerWidth;
      const scrollEnd = -textWidth;
      const totalDistance = containerWidth + textWidth;

      const speed = 50;
      const newDuration = totalDistance / speed;

      setStart(scrollStart);
      setEnd(scrollEnd);
      setDuration(newDuration);
    };

    updateAnimation();

    window.addEventListener("resize", updateAnimation);
    return () => window.removeEventListener("resize", updateAnimation);
  }, [data.textValue, data.width, data.fontSize]);

  return (
    <LinkableGraphicWrapper type={mode} obj={data}>
      <div
        ref={containerRef}
        style={{
          ...BuildTextStyle(data, true),
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          ref={textRef}
          className="scroll-text"
          style={
            {
              "--scroll-start": `${start}px`,
              "--scroll-end": `${end}px`,
              "--scroll-duration": `${duration}s`,
            } as React.CSSProperties
          }
        >
          {data.textValue}
        </div>
      </div>
    </LinkableGraphicWrapper>
  );
}
