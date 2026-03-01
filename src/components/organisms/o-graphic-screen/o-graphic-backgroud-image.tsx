import { BuildBackgroundImageStyle } from "./o-graphic-helper";

import type { BackgroundGraphicItem } from "@/types";

import { getFullUrl } from "@/lib/helpers/get-url-helper";

const MAX_WIDTH = 1600;
const MAX_HEIGHT = 740;

export function BackgroundImage({ data }: { data: BackgroundGraphicItem }) {
  const imageUrl = getFullUrl(data.imagePath);

  if (!imageUrl) return null;

  return (
    <img
      src={imageUrl}
      alt=""
      style={{
        ...BuildBackgroundImageStyle(data, MAX_WIDTH, MAX_HEIGHT),
        zIndex: data.stackingOrder ?? 0,
      }}
    />
  );
}
