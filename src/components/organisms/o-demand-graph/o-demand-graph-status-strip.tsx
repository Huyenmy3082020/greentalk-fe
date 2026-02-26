import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { mergeAlertLevelArrays } from "./demand-helper";

import type { DemandGraphStatusStripProps, DemandStatusItem } from "@/types/demand.types";

import { Caption } from "@/components/atoms/a-typography";
import { cn } from "@/lib/utils";

// Color mappings for each alert level
const STATUS_COLORS: Record<DemandStatusItem["type"], string> = {
  normal: "bg-[var(--normal)]",
  level1: "bg-[var(--alarm-1)]",
  level2: "bg-[var(--alarm-2)]",
  level3: "bg-[var(--alarm-3)]",
  level4: "bg-[var(--alarm-4)]",
  failed: "bg-[var(--failed)]",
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
  plotLeft,
  plotWidth,
  hasData = true,
}: DemandGraphStatusStripProps & {
  plotLeft?: number;
  plotWidth?: number;
  /** When false, all cells display white (no data / chart not drawn) */
  hasData?: boolean;
}) => {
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
  // When hasData is false, fill with -1 (white/null) for all cells
  const mergedLevels = useMemo(() => {
    if (!hasData) {
      return Array(duration).fill(-1);
    }
    return mergeAlertLevelArrays(alertLevelArrays || [], duration);
  }, [alertLevelArrays, duration, hasData]);

  // Total number of cells (duration + 1 for new cycle indicator)
  const totalCells = duration + 1;

  // Calculate width for each cell (equal width)
  const cellWidth = `${100 / totalCells}%`;

  return (
    <div className="pb-4 rounded-lg" style={{ paddingLeft: plotLeft ?? 40, paddingRight: 16 }}>
      <Caption className="text-foreground mb-2">{t("statusChangeGraph")}</Caption>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 md:gap-4 mb-2">
        {legendItems.map((item) => (
          <div key={item.type} className="flex items-center gap-1.5">
            <div className={cn("w-3 h-3 md:w-4 md:h-4 shrink-0", STATUS_COLORS[item.type])} />
            <Caption className="text-muted-foreground">{t(item.labelKey, { unit })}</Caption>
          </div>
        ))}
      </div>

      {/* Status Bar – plotWidth aligns cells with chart; max-w-full prevents overflow on small screens */}
      <div
        className="flex h-6 mt-2 mr-2 border border-border rounded overflow-hidden max-w-full"
        style={{ width: plotWidth ?? "100%" }}
      >
        {mergedLevels.map((level, idx) => {
          const statusType = levelToStatusType(level);
          return (
            <div
              key={idx}
              className={cn(
                STATUS_COLORS[statusType],
                "h-full border-r border-gray-100 last:border-r-0",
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
