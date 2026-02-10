import type { BackgroundGraphicItem } from "@/types";

export function BackgroundImage({ data }: { data: BackgroundGraphicItem }) {
  const rawPath = data.imagePath;

  const imageUrl =
    rawPath && !rawPath.startsWith("http")
      ? `http://3.0.152.119:8080/GreenTALK/${rawPath}`
      : rawPath;

  if (!imageUrl) return null;

  return (
    <img
      src={imageUrl}
      alt=""
      className="absolute inset-0 z-0 w-full h-full"
      style={{
        objectFit: data.aspectRatio === "1" ? "contain" : "cover",
      }}
    />
  );
}
