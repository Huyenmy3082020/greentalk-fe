"use client";

import { useNavigate } from "react-router";

import type { ImageGraphicItem } from "@/types";

import { ROUTES } from "@/lib/configs";
import { getFullUrl } from "@/lib/helpers/get-url-helper";
export function ImageItem({ item }: { item: ImageGraphicItem }) {
  const navigate = useNavigate();

  const imageUrl = getFullUrl(item.imagePath);

  const handleClick = () => {
    if (item.linkId === 1) {
      navigate(ROUTES.DASHBOARD.DEMAND_GRAPH.THIRTY_MINUTES);
    } else if (item.linkId === 2) {
      navigate(ROUTES.DASHBOARD.DEMAND_GRAPH.SIXTY_MINUTES);
    }
  };

  const isClickable = item.linkId === 1 || item.linkId === 2;

  return (
    <div
      style={{
        position: "absolute",
        top: item.ypoint ?? 0,
        left: item.xpoint ?? 0,
        display: "inline",
        zIndex: item.stackingOrder ?? 0,
      }}
    >
      <img
        src={imageUrl}
        alt=""
        onClick={isClickable ? handleClick : undefined}
        style={{
          width: item.width ?? undefined,
          height: item.height ?? undefined,
          cursor: isClickable ? "pointer" : "default",
        }}
      />
    </div>
  );
}
