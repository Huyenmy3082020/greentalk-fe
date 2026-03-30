import Highcharts from "highcharts";
import React from "react";
import { useTranslation } from "react-i18next";

import type { TFunction } from "i18next";

import { AChartWrapper } from "@/components/atoms/a-chart/a-chart-wrapper";
import { EMPTY_DATA } from "@/lib/constants";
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
const EMPTY_COLOR = "rgba(200, 200, 200, 0.5)";

/**
 * Builds the data array for the pie chart representing time segments
 */
const buildPieData = (isPM: boolean, segments: Segment[]): Highcharts.PointOptionsObject[] => {
  const periodStart = isPM ? 12 * 60 : 0;
  const periodEnd = isPM ? 24 * 60 : 12 * 60;
  const pieData: Highcharts.PointOptionsObject[] = [];
  let currentTime = periodStart;

  const periodSegments = segments
    .filter((s) => s.start < periodEnd && s.end > periodStart)
    .sort((a, b) => a.start - b.start);

  const formatTime = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return {
      hour: String(h).padStart(2, "0"),
      minute: String(m).padStart(2, "0"),
    };
  };

  periodSegments.forEach((seg) => {
    const segStart = Math.max(seg.start, periodStart);
    const segEnd = Math.min(seg.end, periodEnd);

    if (segStart > currentTime) {
      const sT = formatTime(currentTime);
      const eT = formatTime(segStart);
      pieData.push({
        y: segStart - currentTime,
        color: EMPTY_COLOR,
        custom: {
          isSegment: false,
          startHour: sT.hour,
          startMinute: sT.minute,
          endHour: eT.hour,
          endMinute: eT.minute,
        },
      });
    }

    const color = seg.color || "";

    pieData.push({
      y: segEnd - segStart,
      color: color,
      custom: { isSegment: true, data: seg.data },
    });

    currentTime = segEnd;
  });

  if (currentTime < periodEnd) {
    const sT = formatTime(currentTime);
    const eT = formatTime(periodEnd);
    pieData.push({
      y: periodEnd - currentTime,
      color: EMPTY_COLOR,
      custom: {
        isSegment: false,
        startHour: sT.hour,
        startMinute: sT.minute,
        endHour: eT.hour,
        endMinute: eT.minute,
      },
    });
  }

  return pieData;
};

const createClockOptions = (
  title: string,
  data: Highcharts.PointOptionsObject[],
  t: TFunction,
  pointTypeEnum: SurveillancePointTypeType,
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
        if (!this.options.custom) return false;

        const pt = pointTypeEnum;
        let contentHtml = "";
        let contentHtml2 = "";

        // Text colors are white/gray to match dark background
        const labelStyle = "color: #64748b;";
        const valueStyle = "color: #0f172a; font-weight: 500;";

        let startH = "";
        let startM = "";
        let endH = "";
        let endM = "";

        if (!this.options.custom.isSegment) {
          contentHtml2 = `
            <div style="font-size: 14px; font-weight: bold; color: #94a3b8; padding: 4px 0;">
              NONE
            </div>
          `;
          startH = this.options.custom.startHour ?? "00";
          startM = this.options.custom.startMinute ?? "00";
          endH = this.options.custom.endHour ?? "00";
          endM = this.options.custom.endMinute ?? "00";
        } else {
          const row = this.options.custom.data as SurveillanceRow;
          startH = row.startHour ?? "00";
          startM = row.startMinute ?? "00";
          endH = row.endHour ?? "00";
          endM = row.endMinute ?? "00";

          const formatVal = (val?: string | null) => {
            if (!val || val === "ー" || val === "-" || val === EMPTY_DATA) return "";
            return val;
          };

          if (pt === SurveillancePointType.DEMAND) {
            const d = row as DemandRow;
            contentHtml = `
              <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.demand.targetValue")}:</span><span style="${valueStyle}">${formatVal(d.targetValue)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.demand.noteLight")}:</span><span style="${valueStyle}">${formatVal(d.noteLightTrigger)}/${formatVal(d.noteLightRestore)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.demand.noteHeavy")}:</span><span style="${valueStyle}">${formatVal(d.noteHeavyTrigger)}/${formatVal(d.noteHeavyRestore)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.demand.alertLight")}:</span><span style="${valueStyle}">${formatVal(d.alertLightTrigger)}/${formatVal(d.alertLightRestore)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.demand.alertHeavy")}:</span><span style="${valueStyle}">${formatVal(d.alertHeavyTrigger)}/${formatVal(d.alertHeavyRestore)}</span>
            </div>
          `;
          } else if (pt === SurveillancePointType.ANALOG) {
            const d = row as AnalogRow;
            contentHtml = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.analog.upperLimitTrigger")}:</span><span style="${valueStyle}">${formatVal(d.upperLimitTrigger)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.analog.upperLimitRestore")}:</span><span style="${valueStyle}">${formatVal(d.upperLimitRestore)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.analog.lowerLimitTrigger")}:</span><span style="${valueStyle}">${formatVal(d.lowerLimitTrigger)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.analog.lowerLimitRestore")}:</span><span style="${valueStyle}">${formatVal(d.lowerLimitRestore)}</span>
            </div>
          `;
          } else if (pt === SurveillancePointType.SCHEDULE) {
            const d = row as ScheduleRow;
            contentHtml = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.schedule.inTimeAction")}:</span><span style="${valueStyle}">${formatVal(d.inTimeAction)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.schedule.endTimeAction")}:</span><span style="${valueStyle}">${formatVal(d.analogValueEnd)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("panel.schedule.continuousLimitTime")}:</span><span style="${valueStyle}">${formatVal(d.continuousLimitTime)}</span>
            </div>
          `;
          } else if (pt === SurveillancePointType.CYCLE) {
            const d = row as CycleRow;
            contentHtml = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">${t("table.cycle.cyclePattern")}:</span><span style="${valueStyle}">${formatVal(d.cyclePatternName)}</span>
            </div>
          `;
          }
        } // close 'else'

        return `
          <div style="font-size: 12px; min-width: 220px; color: #0f172a;">
            <div style="text-align: left;">
              ${contentHtml2}
            </div>
            ${contentHtml}
            <div style="display: flex; justify-content: space-between; margin-top: 4px;">
              <span style="${labelStyle}">${t("table.time")}:</span><span style="${valueStyle}">${startH}:${startM}〜${endH}:${endM}</span>
            </div>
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

  const resolvedType = surveillancePointType ?? SurveillancePointType.ANALOG;
  const resolvedPointTypeStr = pointType ?? PointType.AO;

  const isScheduleDO =
    resolvedType === SurveillancePointType.SCHEDULE && resolvedPointTypeStr.toLowerCase() === "do";

  const segments: Segment[] = React.useMemo(() => {
    const sortedRows = [...rows].sort((a, b) => {
      const aStart = parseInt(a.startHour || "0", 10) * 60 + parseInt(a.startMinute || "0", 10);
      const bStart = parseInt(b.startHour || "0", 10) * 60 + parseInt(b.startMinute || "0", 10);
      return aStart - bStart;
    });

    const allSegments: Segment[] = [];

    sortedRows.forEach((row, idx) => {
      const start = parseInt(row.startHour || "0", 10) * 60 + parseInt(row.startMinute || "0", 10);
      let end = parseInt(row.endHour || "0", 10) * 60 + parseInt(row.endMinute || "0", 10);

      if (end === 0) end = 1440;

      let color: string;
      if (isScheduleDO) {
        const scheduleRow = row as ScheduleRow;
        color = scheduleRow.inTimeAction === "ON" ? ANALOG_COLORS[7] : ANALOG_COLORS[5];
      } else {
        color = ANALOG_COLORS[idx % ANALOG_COLORS.length];
      }

      if (start > end) {
        allSegments.push({ start, end: 1440, data: row, color });
        allSegments.push({ start: 0, end, data: row, color });
      } else {
        allSegments.push({ start, end, data: row, color });
      }
    });

    return allSegments;
  }, [rows, isScheduleDO]);

  const amOptions = React.useMemo(
    () =>
      createClockOptions(
        t("clock.am", { defaultValue: "AM" }),
        buildPieData(false, segments),
        t,
        resolvedType,
      ),
    [t, segments, resolvedType],
  );
  const pmOptions = React.useMemo(
    () =>
      createClockOptions(
        t("clock.pm", { defaultValue: "PM" }),
        buildPieData(true, segments),
        t,
        resolvedType,
      ),
    [t, segments, resolvedType],
  );

  return (
    <div className="flex flex-wrap gap-6 items-center justify-around py-6">
      <div className="flex flex-col items-center">
        <AChartWrapper highcharts={Highcharts} options={amOptions} />
      </div>
      <div className="flex flex-col items-center">
        <AChartWrapper highcharts={Highcharts} options={pmOptions} />
      </div>
    </div>
  );
};
