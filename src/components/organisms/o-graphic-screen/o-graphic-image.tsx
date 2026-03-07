"use client";

import { LinkableGraphicWrapper } from "./o-graphic-screen-chart-render-link";

import type { GraphicEditModeType, ImageGraphicItem } from "@/types";

import { getFullUrl } from "@/lib/helpers/get-url-helper";

export function ImageItem({ item, mode }: { item: ImageGraphicItem; mode?: GraphicEditModeType }) {
  const imageUrl = getFullUrl(item.imagePath);
  if (!imageUrl) return null;

  return (
    <LinkableGraphicWrapper obj={item ?? undefined} zIndex={item.stackingOrder} type={mode}>
      <img
        src={imageUrl}
        alt=""
        style={{
          width: item.width ?? undefined,
          height: item.height ?? undefined,
        }}
      />
    </LinkableGraphicWrapper>
  );
}
