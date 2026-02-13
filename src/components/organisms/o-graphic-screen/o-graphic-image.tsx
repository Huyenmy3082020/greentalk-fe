"use client";

import { useNavigate } from "react-router";

import type { ImageGraphicItem } from "@/types";

import { ROUTES } from "@/lib/configs";
import { getFullUrl } from "@/lib/helpers/get-url-helper";

export function ImageItem({ item }: { item: ImageGraphicItem }) {
  const navigate = useNavigate();
  const imageUrl = getFullUrl(item.imagePath);

  if (!imageUrl) return null;

  const handleClick = () => {
    if (item.linkId === 1) {
      navigate(ROUTES.DASHBOARD.DEMAND_GRAPH.THIRTY_MINUTES);
    } else if (item.linkId === 2) {
      navigate(ROUTES.DASHBOARD.DEMAND_GRAPH.SIXTY_MINUTES);
    }
  };

  const isClickable = item.linkId === 1 || item.linkId === 2;

  return (
    <img
      src={imageUrl}
      alt=""
      onClick={isClickable ? handleClick : undefined}
      className="absolute"
      style={{
        left: item.xpoint,
        top: item.ypoint,
        width: item.width,
        height: item.height,
        zIndex: item.stackingOrder ?? 0,
        cursor: isClickable ? "pointer" : "default",
      }}
    />
  );
}
