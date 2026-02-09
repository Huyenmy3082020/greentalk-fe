import type { GraphicBackgroundImage } from "@/types/graphic.type";

export function BackgroundImage({ data }: { data: GraphicBackgroundImage }) {
  return (
    <img
      src={data.imagePath}
      alt=""
      className="absolute"
      style={{
        left: data.xPoint ?? 0,
        top: data.yPoint ?? 0,
        width: data.width,
        height: data.height,
        objectFit: data.aspectRatio === "1" ? "contain" : "fill",
      }}
    />
  );
}
