"use client";

import { LinkableGraphicWrapper } from "./o-graphic-screen-chart-render-link";

import type { GraphicEditModeType, ImageGraphicItem } from "@/types";

import { getFullUrl } from "@/lib/helpers/get-url-helper";

export function ImageItem({ item, mode }: { item: ImageGraphicItem; mode?: GraphicEditModeType }) {
  const imageUrl = getFullUrl(item.imagePath);
  if (!imageUrl) return null;

  return (
    <LinkableGraphicWrapper obj={item ?? undefined} zIndex={item.stackingOrder} type={mode}>
      <div
        style={{
          width: item.width ?? undefined,
          height: item.height ?? undefined,
          zIndex: item.stackingOrder ?? 0,
          cursor: item.linkId ? "pointer" : "default",
          overflow: "hidden",
        }}
      >
        <img
          src={imageUrl}
          alt=""
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          style={{
            display: "block",
            objectFit: "fill",
            userSelect: "none",
            width: "100%",
            height: "100%",
          }}
        />
      </div>
    </LinkableGraphicWrapper>
  );
}
