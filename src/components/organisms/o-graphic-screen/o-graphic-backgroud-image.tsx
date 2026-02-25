import type { BackgroundGraphicItem } from "@/types";

import { getFullUrl } from "@/lib/helpers/get-url-helper";

export function BackgroundImage({ data }: { data: BackgroundGraphicItem }) {
  const imageUrl = getFullUrl(data.imagePath);

  if (!imageUrl) return null;

  return (
    <img
      src={imageUrl}
      alt=""
      className="absolute inset-0 z-0 w-full h-full"
      style={{
        objectFit: data.aspectRatio === "1" ? "contain" : "cover",
        zIndex: data.stackingOrder ?? 0,
      }}
    />
  );
}
