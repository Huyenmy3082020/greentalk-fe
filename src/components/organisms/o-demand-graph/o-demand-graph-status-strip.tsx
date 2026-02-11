import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { mergeAlertLevelArrays } from "./demand-helper";

import type { DemandGraphStatusStripProps, DemandStatusItem } from "@/types/demand.types";

import { Body2, Caption } from "@/components/atoms/a-typography";
import { cn } from "@/lib/utils";

// Color mappings for each alert level
const STATUS_COLORS: Record<DemandStatusItem["type"], string> = {
  normal: "bg-teal-200",
  level1: "bg-yellow-300",
  level2: "bg-orange-400",
  level3: "bg-orange-600",
  level4: "bg-red-500",
  failed: "bg-slate-400",
  null: "bg-white",
};

// Map numeric level to status type
const LEVEL_TO_STATUS: Record<number, DemandStatusItem["type"]> = {
  0: "normal",
  1: "level1",
  2: "level2",
  3: "level3",
  4: "level4",
};

/**
 * Convert numeric level to status type
 * @param level - Numeric alert level (0-4)
 * @returns Status type string
 */
const levelToStatusType = (level: number): DemandStatusItem["type"] => {
  if (level > 4) {
    return "failed";
  }
  if (level < 0) {
    return "null";
  }
  return LEVEL_TO_STATUS[level] || "normal";
};

export const ODemandGraphStatusStrip = ({
  duration,
  alertLevelArrays,
  unit = "",
}: DemandGraphStatusStripProps) => {
  const { t } = useTranslation("demand-graph");

  // Legend items for the status bar
  const legendItems: Array<{ type: DemandStatusItem["type"]; labelKey: string }> = [
    { type: "normal", labelKey: "statusNormal" },
    { type: "level1", labelKey: "statusLevel1" },
    { type: "level2", labelKey: "statusLevel2" },
    { type: "level3", labelKey: "statusLevel3" },
    { type: "level4", labelKey: "statusLevel4" },
    { type: "failed", labelKey: "statusFailed" },
  ];

  // Calculate merged status array from alert level arrays
  // duration = 30 -> 30 cells + 1 transparent cell = 31 cells
  // duration = 60 -> 60 cells + 1 transparent cell = 61 cells
  const mergedLevels = useMemo(() => {
    return mergeAlertLevelArrays(alertLevelArrays || [], duration);
  }, [alertLevelArrays, duration]);

  // Total number of cells (duration + 1 for new cycle indicator)
  const totalCells = duration + 1;

  // Calculate width for each cell (equal width)
  const cellWidth = `${100 / totalCells}%`;

  return (
    <div className="px-12 pb-4 rounded-lg">
      <Body2 className="text-muted-foreground mb-4">{t("statusChangeGraph")}</Body2>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-2">
        {legendItems.map((item) => (
          <div key={item.type} className="flex items-center gap-2">
            <div className={cn("w-4 h-4", STATUS_COLORS[item.type])} />
            <Caption className="text-muted-foreground">{t(item.labelKey, { unit })}</Caption>
          </div>
        ))}
      </div>

      {/* Status Bar */}
      <div className="flex h-6 w-full mt-2 border border-border rounded overflow-hidden">
        {/* Render cells for each minute */}
        {mergedLevels.map((level, idx) => {
          const statusType = levelToStatusType(level);
          return (
            <div
              key={idx}
              className={cn(
                STATUS_COLORS[statusType],
                "h-full border-r border-white/50 last:border-r-0",
              )}
              style={{ width: cellWidth }}
              title={`${idx + 1}分 - Level ${level}`}
            />
          );
        })}

        {/* Last cell - transparent for new cycle indicator */}
        <div
          className="h-full bg-transparent border-l border-dashed border-gray-200"
          style={{ width: cellWidth }}
          title={t("newCycle") || "New Cycle"}
        />
      </div>
    </div>
  );
};
