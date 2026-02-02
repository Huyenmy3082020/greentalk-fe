import { useTranslation } from "react-i18next";

import type { DemandStatusItem, DemandGraphStatusStripProps } from "./o-demand-graph.types";

import { Body2, Caption } from "@/components/atoms/a-typography";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<DemandStatusItem["type"], string> = {
  normal: "bg-blue-200",
  level1: "bg-yellow-300",
  level2: "bg-orange-400",
  level3: "bg-orange-600",
  level4: "bg-red-500",
  failed: "bg-gray-200",
};

export const ODemandGraphStatusStrip = ({ statuses }: DemandGraphStatusStripProps) => {
  const { t } = useTranslation("demand-graph");

  const legendItems: Array<{ type: DemandStatusItem["type"]; labelKey: string }> = [
    { type: "normal", labelKey: "statusNormal" },
    { type: "level1", labelKey: "statusLevel1" },
    { type: "level2", labelKey: "statusLevel2" },
    { type: "level3", labelKey: "statusLevel3" },
    { type: "level4", labelKey: "statusLevel4" },
    { type: "failed", labelKey: "statusFailed" },
  ];

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <Body2 className="text-muted-foreground mb-4">{t("statusChangeGraph")}</Body2>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-2">
        {legendItems.map((item) => (
          <div key={item.type} className="flex items-center gap-2">
            <div className={cn("w-4 h-4", STATUS_COLORS[item.type])} />
            <Caption className="text-muted-foreground">{t(item.labelKey)}</Caption>
          </div>
        ))}
      </div>

      {/* Status Bar */}
      <div className="flex h-6 w-full mt-2 border border-border rounded">
        {statuses.map((status, idx) => (
          <div
            key={idx}
            className={cn(
              STATUS_COLORS[status.type],
              "h-full border-r border-white last:border-r-0",
            )}
            style={{ width: status.width }}
          />
        ))}
      </div>
    </div>
  );
};
