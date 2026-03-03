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

// Map status type to i18n key for tooltip labels
const STATUS_TYPE_I18N_KEY: Record<DemandStatusItem["type"], string> = {
  normal: "statusNormal",
  level1: "alarmLevel1",
  level2: "alarmLevel2",
  level3: "alarmLevel3",
  level4: "alarmLevel4",
  failed: "statusFailed",
  null: "",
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
  hasData = true,
  alertLevelSums,
  // mode,
}: DemandGraphStatusStripProps & {
  plotLeft?: number;
  /** When false, all cells display white (no data / chart not drawn) */
  hasData?: boolean;
  /** Sum of alertLvXValue1-5 for each level (1-4) */
  alertLevelSums?: Record<number, number | null>;
  mode: "current" | "past";
}) => {
  const { t } = useTranslation("demand-graph");

  // Legend items for the status bar
  const legendItems: Array<{ type: DemandStatusItem["type"]; labelKey: string; level?: number }> = [
    { type: "normal", labelKey: "statusNormal" },
    { type: "level1", labelKey: "statusLevel1", level: 1 },
    { type: "level2", labelKey: "statusLevel2", level: 2 },
    { type: "level3", labelKey: "statusLevel3", level: 3 },
    { type: "level4", labelKey: "statusLevel4", level: 4 },
    { type: "failed", labelKey: "statusFailed" },
  ];

  // Calculate merged status array from alert level arrays
  // When hasData is false, fill with -1 (white/null) for all cells
  const mergedLevels = useMemo(() => {
    if (!hasData) {
      return Array(duration).fill(-1);
    }
    return mergeAlertLevelArrays(alertLevelArrays || [], duration + 1);
  }, [alertLevelArrays, duration, hasData]);

  // Total number of cells (duration + 1 for new cycle indicator)
  const totalCells = duration + 1;

  // Calculate width for each cell (equal width)
  const cellWidth = `${100 / totalCells}%`;

  /**
   * Build label text: "Alert Level X 123.45 (kW)" or "Normal (kW)"
   * @param item - Legend item with type, labelKey, and optional level
   * @returns Formatted label string
   */
  const getLegendLabel = (item: (typeof legendItems)[number]) => {
    const baseLabel = t(item.labelKey, {
      unit:
        unit && mergeAlertLevelArrays(alertLevelArrays || [], duration)?.length > 0 && hasData
          ? unit
          : "...",
    });
    if (
      item.level &&
      alertLevelSums &&
      mergeAlertLevelArrays(alertLevelArrays || [], duration)?.length > 0 &&
      hasData
    ) {
      const sum = alertLevelSums[item.level];
      if (sum !== undefined && sum !== null) {
        const unitSuffix = unit ? sum + " " + unit : "";
        return t(item.labelKey, { unit: unitSuffix }).trim();
      }
    }
    return baseLabel;
  };

  return (
    <div className="pb-4 rounded-lg pr-4" style={{ paddingLeft: plotLeft ?? 40 }}>
      <Caption className="text-foreground mb-2">{t("statusChangeGraph")}</Caption>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 md:gap-4 mb-2">
        {legendItems.map((item) => (
          <div key={item.type} className="flex items-center gap-1.5">
            <div className={cn("w-3 h-3 md:w-4 md:h-4 shrink-0", STATUS_COLORS[item.type])} />
            <Caption className="text-muted-foreground">{getLegendLabel(item)}</Caption>
          </div>
        ))}
      </div>

      {/* Status Bar – fills remaining width after plotLeft padding, auto-aligns with chart */}
      <div className="flex h-6 mt-2 mr-2 border border-border rounded overflow-hidden w-full">
        {mergedLevels.map((level, idx) => {
          const isNewCycleCell = idx === mergedLevels.length - 1;
          const statusType = levelToStatusType(level);
          return (
            <div
              key={idx}
              className={cn(
                isNewCycleCell
                  ? hasData &&
                    alertLevelArrays?.length &&
                    mergedLevels[mergedLevels.length - 1] >= 0
                    ? STATUS_COLORS.normal
                    : "bg-white"
                  : STATUS_COLORS[statusType],
                "h-full",
                // isNewCycleCell
                //   ? "border-l border-dashed border-gray-200"
                //   : "border-r border-gray-100 last:border-r-0",
                "border-r border-gray-100 last:border-r-0",
              )}
              style={{ width: cellWidth }}
              title={
                statusType === "null"
                  ? undefined
                  : isNewCycleCell
                    ? t(STATUS_TYPE_I18N_KEY["normal"]) || t("newCycle")
                    : t("statusCellTooltip", {
                        minute: idx,
                        level: STATUS_TYPE_I18N_KEY[statusType],
                      })
              }
            />
          );
        })}
      </div>
    </div>
  );
};
