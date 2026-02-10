import type { PointGraphicItem } from "@/types";

type PointStatus = "normal" | "alert1" | "alert2" | "alert3" | "alert4";

export function PointMonitor({ item }: { item: PointGraphicItem }) {
  const status: PointStatus = "normal";

  const iconMap: Record<PointStatus, string | undefined> = {
    normal: item.template?.normalImagePath,
    alert1: item.template?.alert1ImagePath,
    alert2: item.template?.alert2ImagePath,
    alert3: item.template?.alert3ImagePath,
    alert4: item.template?.alert4ImagePath,
  };

  const rawIcon = iconMap[status];

  const icon = rawIcon
    ? rawIcon.startsWith("http")
      ? rawIcon
      : `http://3.0.152.119:8080/GreenTALK/${rawIcon}`
    : undefined;

  if (!icon) return null;

  return (
    <div
      className="absolute"
      style={{
        left: item.xpoint,
        top: item.ypoint,
      }}
    >
      <img
        src={icon}
        width={item.widthTemplate ?? item.template?.width}
        height={item.heightTemplate ?? item.template?.height}
        alt=""
      />
    </div>
  );
}
