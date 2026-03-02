"use client";

import { LinkableGraphicWrapper } from "./o-graphic-screen-chart-render-link";

import type { ImageGraphicItem } from "@/types";

import { getFullUrl } from "@/lib/helpers/get-url-helper";

export function ImageItem({ item }: { item: ImageGraphicItem }) {
  const imageUrl = getFullUrl(item.imagePath);
  if (!imageUrl) return null;

  return (
    <LinkableGraphicWrapper
      linkId={item.linkId ?? undefined}
      zIndex={item.stackingOrder}
      top={item.ypoint}
      left={item.xpoint}
    >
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
