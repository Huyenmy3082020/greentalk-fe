import type { ImageGraphicItem } from "@/types/graphic.type";

export function ImageItem({ item }: { item: ImageGraphicItem }) {
  const rawPath = item.imagePath;

  const imageUrl = rawPath
    ? rawPath.startsWith("http")
      ? rawPath
      : `http://3.0.152.119:8080/GreenTALK/${rawPath}`
    : undefined;

  if (!imageUrl) return null;

  return (
    <img
      src={imageUrl}
      alt=""
      className="absolute"
      style={{
        left: item.xpoint,
        top: item.ypoint,
        width: item.width,
        height: item.height,
      }}
    />
  );
}
