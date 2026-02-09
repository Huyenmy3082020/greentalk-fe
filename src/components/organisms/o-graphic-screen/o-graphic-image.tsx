import type { GraphicImage } from "@/types/graphic.type";

export function ImageItem({ item }: { item: GraphicImage }) {
  return (
    <img
      src={item.imagePath}
      alt=""
      className="absolute"
      style={{
        left: item.xPoint,
        top: item.yPoint,
        width: item.width,
        height: item.height,
      }}
    />
  );
}
