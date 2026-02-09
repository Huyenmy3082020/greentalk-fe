import type { GraphicPointMonitor } from "@/types/graphic.type";

export function PointMonitor({ item }: { item: GraphicPointMonitor }) {
  const status: "normal" | "warning" | "alarm" = "normal";

  const iconMap = {
    normal: item.template.normalImagePath,
    warning: item.template.warningImagePath,
    alarm: item.template.alarmImagePath,
  };

  return (
    <div
      className="absolute flex items-center gap-2"
      style={{
        left: item.xPoint,
        top: item.yPoint,
        fontSize: item.fontSize,
      }}
    >
      <img src={iconMap[status]} width={item.template.width} height={item.template.height} />
    </div>
  );
}
