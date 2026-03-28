import Highcharts from "highcharts";
import React from "react";
import { useTranslation } from "react-i18next";

import type { TFunction } from "i18next";

import { AChartWrapper } from "@/components/atoms/a-chart/a-chart-wrapper";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";
import {
  SurveillancePointType,
  type SurveillancePointTypeType,
  type SurveillanceRow,
  type AnalogRow,
  type DemandRow,
  type ScheduleRow,
  type CycleRow,
  PointType,
} from "@/types";

type Segment = {
  start: number;
  end: number;
  data: SurveillanceRow;
  color?: string;
};

const ANALOG_COLORS = [
  "#00c951", // Màu 1: green500
  "#00a6f4", // Màu 2: sky500
  "#00bc7d", // Màu 3: emerald500
  "#7ccf00", // Màu 4: lime500
  "#ff2056", // Màu 5: rose500
  "#2b7fff", // Màu 6: blue500
  "#00bba7", // Màu 7: teal500
  "#ff6900", // Màu 8: orange500
  "#00b8db", // Màu 9: cyan500
  "#efb100", // Màu 10: yellow500
  "#615fff", // Màu 11: indigo500
  "#ff6467", // Màu 12: red400
];
const EMPTY_COLOR = "rgba(200, 200, 200, 0.5)"; // xám nhạt

/**
 * Builds the data array for the pie chart representing time segments
 */
const buildPieData = (
  isPM: boolean,
  segments: Segment[],
  pointTypeEnum: SurveillancePointTypeType,
  pointTypeStr: string,
): Highcharts.PointOptionsObject[] => {
  const periodStart = isPM ? 12 * 60 : 0;
  const periodEnd = isPM ? 24 * 60 : 12 * 60;
  const pieData: Highcharts.PointOptionsObject[] = [];
  let currentTime = periodStart;

  // Filter segments that intersect with this 12-hour period
  const periodSegments = segments
    .filter((s) => s.start < periodEnd && s.end > periodStart)
    .sort((a, b) => a.start - b.start);

  const isScheduleDO =
    pointTypeEnum === SurveillancePointType.SCHEDULE && pointTypeStr.toLowerCase() === "do";

  periodSegments.forEach((seg) => {
    const segStart = Math.max(seg.start, periodStart);
    const segEnd = Math.min(seg.end, periodEnd);

    // If there is an empty gap before this segment, add an empty slice
    if (segStart > currentTime) {
      pieData.push({
        y: segStart - currentTime,
        color: EMPTY_COLOR,
        custom: { isSegment: false },
      });
    }

    // Determine color based on type
    let color = seg.color || "";
    if (isScheduleDO) {
      const scheduleRow = seg.data as ScheduleRow;
      color = scheduleRow.inTimeAction === "ON" ? "#fb923c" : "#60a5fa";
    }

    // Add the active segment
    pieData.push({
      y: segEnd - segStart,
      color: color,
      custom: { isSegment: true, data: seg.data, pointTypeEnum },
    });

    currentTime = segEnd;
  });

  // If there is an empty gap after the last segment until the period ends
  if (currentTime < periodEnd) {
    pieData.push({
      y: periodEnd - currentTime,
      color: EMPTY_COLOR,
      custom: { isSegment: false },
    });
  }

  return pieData;
};

const createClockOptions = (
  title: string,
  data: Highcharts.PointOptionsObject[],
  t: TFunction,
): Highcharts.Options => {
  return {
    chart: {
      type: "pie",
      backgroundColor: "transparent",
      height: 300,
      width: 300,
      margin: [0, 0, 0, 0],
      spacing: [0, 0, 0, 0],
    },
    title: {
      text: title,
      align: "center",
      verticalAlign: "middle",
      y: 20, // Tweak slightly to precisely center 20px font optically
      style: {
        fontSize: "20px",
        color: "#64748b",
        fontWeight: "bold",
      },
    },
    credits: { enabled: false },
    tooltip: {
      useHTML: true,
      outside: true,
      backgroundColor: "#ffffff",
      borderRadius: 8,
      borderWidth: 1,
      borderColor: "#e2e8f0",
      shadow: true,
      padding: 12,
      formatter: function (this: Highcharts.Point) {
        if (!this.options.custom?.isSegment) return false;

        const row = this.options.custom.data as SurveillanceRow;
        const pt = this.options.custom.pointTypeEnum as SurveillancePointTypeType;
        let contentHtml = "";

        // Text colors are white/gray to match dark background
        const labelStyle = "color: #64748b;";
        const valueStyle = "color: #0f172a; font-weight: 500;";

        // Depending on the surveillance type, build different tooltip content
        if (pt === SurveillancePointType.DEMAND) {
          const d = row as DemandRow;
          contentHtml = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.demand.targetValue")}:</span><span style="${valueStyle}">${d.targetValue}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.demand.noteLight")}:</span><span style="${valueStyle}">${d.noteLightTrigger}/${d.noteLightRestore}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="${labelStyle}">${t("table.demand.alertHeavy")}:</span><span style="${valueStyle}">${d.alertHeavyTrigger}/${d.alertHeavyRestore}</span>
            </div>
          `;
        } else if (pt === SurveillancePointType.ANALOG) {
          const d = row as AnalogRow;
          contentHtml = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.analog.upperLimitTrigger")}:</span><span style="${valueStyle}">${d.upperLimitTrigger}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.analog.upperLimitRestore")}:</span><span style="${valueStyle}">${d.upperLimitRestore}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.analog.lowerLimitTrigger")}:</span><span style="${valueStyle}">${d.lowerLimitTrigger}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="${labelStyle}">${t("table.analog.lowerLimitRestore")}:</span><span style="${valueStyle}">${d.lowerLimitRestore}</span>
            </div>
          `;
        } else if (pt === SurveillancePointType.SCHEDULE) {
          const d = row as ScheduleRow;
          contentHtml = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.schedule.inTimeAction")}:</span><span style="${valueStyle}">${d.inTimeAction}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.schedule.endTimeAction")}:</span><span style="${valueStyle}">${d.endTimeAction}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="${labelStyle}">${t("table.schedule.limitTime")}:</span><span style="${valueStyle}">${d.continuousLimitTime}</span>
            </div>
          `;
        } else if (pt === SurveillancePointType.CYCLE) {
          const d = row as CycleRow;
          contentHtml = `
            <div style="display: flex; justify-content: space-between;">
              <span style="${labelStyle}">${t("table.cycle.cyclePattern")}:</span><span style="${valueStyle}">${d.cyclePatternName}</span>
            </div>
          `;
        }

        const timeRangeStr = `${row.startHour}${t("time.hour")}${row.startMinute}${t("time.minute")}〜${row.endHour}${t("time.hour")}${row.endMinute}${t("time.minute")}`;

        return `
          <div style="font-size: 12px; min-width: 220px; color: #0f172a;">
            <div style="margin-bottom: 8px; font-weight: bold;">${timeRangeStr}</div>
            ${contentHtml}
          </div>
        `;
      },
    },
    plotOptions: {
      pie: {
        center: ["50%", "50%"],
        states: {
          hover: { enabled: false },
          inactive: { opacity: 1 },
        },
        borderWidth: 0,
      },
      series: {
        animation: false,
      },
    },
    series: [
      {
        type: "pie",
        name: "Labels",
        size: "100%",
        innerSize: "85%", // Thickness for the labels ring
        startAngle: -15, // Shift 15 degrees so the label falls exactly at the hour marks
        endAngle: 345,
        dataLabels: {
          enabled: true,
          distance: -20, // Negative distance places the label inside the slice
          format: "{point.name}",
          style: {
            fontSize: "12px",
            color: "#64748b",
            fontWeight: "normal",
            textOutline: "none",
          },
        },
        enableMouseTracking: false,
        data: [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((hour) => ({
          y: 1,
          name: hour.toString(),
          color: "transparent",
        })),
      },
      {
        type: "pie",
        name: "Segments",
        size: "68%",
        innerSize: "75%",
        startAngle: 0, // Start at exactly 12:00 (Top)
        endAngle: 360,
        dataLabels: { enabled: false },
        data: data,
      },
    ],
  };
};

export const OSurveillanceInfoSettingClock = ({
  surveillancePointType,
  pointType,
}: {
  surveillancePointType?: SurveillancePointTypeType;
  pointType?: string;
}) => {
  const { t } = useTranslation("surveillance-info-setting");
  const rows = useSurveillanceInfoSettingStore((s) =>
    s.activeTab === "work" ? s.workRows : s.unworkRows,
  );

  // Default to ANALOG if undefined for safety fallback
  const resolvedType = surveillancePointType ?? SurveillancePointType.ANALOG;
  const resolvedPointTypeStr = pointType ?? PointType.AO;

  // Convert store rows into segments for the pie chart
  const segments: Segment[] = React.useMemo(() => {
    // 1. Sort rows by start time to maintain consistent color assignment
    // (We sort the original rows before transforming to handle cross-midnight logically)
    const sortedRows = [...rows].sort((a, b) => {
      const aStart = parseInt(a.startHour || "0", 10) * 60 + parseInt(a.startMinute || "0", 10);
      const bStart = parseInt(b.startHour || "0", 10) * 60 + parseInt(b.startMinute || "0", 10);
      return aStart - bStart;
    });

    const allSegments: Segment[] = [];

    // 2. Map rows to segments, handling cross-midnight time
    sortedRows.forEach((row, idx) => {
      const start = parseInt(row.startHour || "0", 10) * 60 + parseInt(row.startMinute || "0", 10);
      let end = parseInt(row.endHour || "0", 10) * 60 + parseInt(row.endMinute || "0", 10);

      // Ensure end time of 00:00 becomes 24:00 (1440 minutes) to visualize properly
      if (end === 0) end = 1440;

      const color = ANALOG_COLORS[idx % ANALOG_COLORS.length];

      if (start > end) {
        // Cross midnight case (e.g., 20:00 to 01:00)
        allSegments.push({ start, end: 1440, data: row, color });
        allSegments.push({ start: 0, end, data: row, color });
      } else {
        // Normal case
        allSegments.push({ start, end, data: row, color });
      }
    });

    return allSegments;
  }, [rows]);

  const amOptions = React.useMemo(
    () =>
      createClockOptions(
        t("clock.am", { defaultValue: "AM" }),
        buildPieData(false, segments, resolvedType, resolvedPointTypeStr),
        t,
      ),
    [t, segments, resolvedType, resolvedPointTypeStr],
  );
  const pmOptions = React.useMemo(
    () =>
      createClockOptions(
        t("clock.pm", { defaultValue: "PM" }),
        buildPieData(true, segments, resolvedType, resolvedPointTypeStr),
        t,
      ),
    [t, segments, resolvedType, resolvedPointTypeStr],
  );

  return (
    <div className="flex flex-wrap gap-6 items-center justify-around  border-b border-slate-100 py-6">
      <div className="flex flex-col items-center">
        <AChartWrapper highcharts={Highcharts} options={amOptions} />
      </div>
      <div className="flex flex-col items-center">
        <AChartWrapper highcharts={Highcharts} options={pmOptions} />
      </div>
    </div>
  );
};
