import Highcharts from "highcharts";
import React from "react";
import { useTranslation } from "react-i18next";

import { AChartWrapper } from "@/components/atoms/a-chart/a-chart-wrapper";
import { SurveillancePointType, type SurveillancePointTypeType } from "@/types";

type SegmentData = {
  timeRange: string;
  // Analog fields
  upperLimit?: string;
  upperRecovery?: string;
  lowerLimit?: string;
  lowerRecovery?: string;
  // Demand fields
  targetValue?: string;
  lightWarning?: string;
  heavyWarning?: string;
  // Schedule fields
  inTimeAction?: string;
  endTimeAction?: string;
  continuousLimitTime?: string;
  // Cycle fields
  cyclePatternName?: string;
};

type Segment = {
  start: number; // in minutes from 00:00
  end: number; // in minutes from 00:00
  data: SegmentData;
};

// Mock data matching the table rows
const MOCK_SEGMENTS: Segment[] = [
  {
    start: 0,
    end: 3 * 60,
    data: {
      timeRange: "00時00分～03時00分",
      upperLimit: "80",
      upperRecovery: "60",
      lowerLimit: "30",
      lowerRecovery: "40",
      targetValue: "100",
      lightWarning: "80",
      heavyWarning: "90",
      inTimeAction: "ON",
      endTimeAction: "OFF",
      continuousLimitTime: "10分",
      cyclePatternName: "パターンA",
    },
  },
  {
    start: 6 * 60,
    end: 9 * 60,
    data: {
      timeRange: "06時00分～09時00分",
      upperLimit: "80",
      upperRecovery: "60",
      lowerLimit: "30",
      lowerRecovery: "40",
      targetValue: "100",
      lightWarning: "80",
      heavyWarning: "90",
      inTimeAction: "OFF", // mock OFF to test color
      endTimeAction: "OFF",
      continuousLimitTime: "10分",
      cyclePatternName: "パターンB",
    },
  },
  {
    start: 13 * 60,
    end: 16 * 60,
    data: {
      timeRange: "13時00分～16時00分",
      upperLimit: "80",
      upperRecovery: "60",
      lowerLimit: "30",
      lowerRecovery: "40",
      targetValue: "100",
      lightWarning: "80",
      heavyWarning: "90",
      inTimeAction: "ON",
      endTimeAction: "OFF",
      continuousLimitTime: "10分",
      cyclePatternName: "パターンC",
    },
  },
  {
    start: 16 * 60,
    end: 20 * 60,
    data: {
      timeRange: "16時00分～20時00分",
      upperLimit: "80",
      upperRecovery: "60",
      lowerLimit: "30",
      lowerRecovery: "40",
      targetValue: "100",
      lightWarning: "80",
      heavyWarning: "90",
      inTimeAction: "OFF",
      endTimeAction: "OFF",
      continuousLimitTime: "10分",
      cyclePatternName: "パターンD",
    },
  },
];

const ANALOG_COLORS = ["#fbcfe8", "#bbf7d0", "#bae6fd"]; // Pink, Green, Blue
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

  periodSegments.forEach((seg, index) => {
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
    let color = "";
    if (isScheduleDO) {
      color = seg.data.inTimeAction === "ON" ? "#fb923c" : "#60a5fa"; // Orange : Blue
    } else {
      color = ANALOG_COLORS[index % 3];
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
      y: 8,
      style: {
        fontSize: "20px",
        color: "#64748b",
        fontWeight: "bold",
      },
    },
    credits: { enabled: false },
    tooltip: {
      useHTML: true,
      backgroundColor: "#333333", // Khung đen
      borderRadius: 8,
      borderWidth: 0,
      shadow: true,
      padding: 12,
      formatter: function (this: Highcharts.Point) {
        if (!this.options.custom?.isSegment) return false;

        const d = this.options.custom.data as SegmentData;
        const pt = this.options.custom.pointTypeEnum as SurveillancePointTypeType;
        let contentHtml = "";

        // Text colors are white/gray to match dark background
        const labelStyle = "color: #94a3b8;";
        const valueStyle = "color: #ffffff; font-weight: 500;";

        // Depending on the surveillance type, build different tooltip content
        if (pt === SurveillancePointType.DEMAND) {
          contentHtml = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">Mục tiêu (目標値):</span><span style="${valueStyle}">${d.targetValue}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">Chú ý nhẹ (注意):</span><span style="${valueStyle}">${d.lightWarning}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="${labelStyle}">Cảnh báo nặng (警報):</span><span style="${valueStyle}">${d.heavyWarning}</span>
            </div>
          `;
        } else if (pt === SurveillancePointType.ANALOG) {
          contentHtml = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">Giới hạn trên:</span><span style="${valueStyle}">${d.upperLimit}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">Phục hồi giới hạn trên:</span><span style="${valueStyle}">${d.upperRecovery}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">Giới hạn dưới:</span><span style="${valueStyle}">${d.lowerLimit}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="${labelStyle}">Phục hồi giới hạn dưới:</span><span style="${valueStyle}">${d.lowerRecovery}</span>
            </div>
          `;
        } else if (pt === SurveillancePointType.SCHEDULE) {
          contentHtml = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">Điều khiển:</span><span style="${valueStyle}">${d.inTimeAction}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="${labelStyle}">Điều khiển kết thúc:</span><span style="${valueStyle}">${d.endTimeAction}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="${labelStyle}">Thời gian duy trì:</span><span style="${valueStyle}">${d.continuousLimitTime}</span>
            </div>
          `;
        } else if (pt === SurveillancePointType.CYCLE) {
          contentHtml = `
            <div style="display: flex; justify-content: space-between;">
              <span style="${labelStyle}">Mẫu chu kỳ:</span><span style="${valueStyle}">${d.cyclePatternName}</span>
            </div>
          `;
        }

        return `
          <div style="font-size: 12px; width: 180px; color: #ffffff;">
            <div style="margin-bottom: 8px; font-weight: bold;">${d.timeRange}</div>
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
        innerSize: "56%",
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

  // Default to ANALOG if undefined for safety fallback
  const resolvedType = surveillancePointType ?? SurveillancePointType.ANALOG;
  const resolvedPointTypeStr = pointType ?? "Ao";

  const amOptions = React.useMemo(
    () =>
      createClockOptions(
        t("clock.am", { defaultValue: "AM" }),
        buildPieData(false, MOCK_SEGMENTS, resolvedType, resolvedPointTypeStr),
      ),
    [t, resolvedType, resolvedPointTypeStr],
  );
  const pmOptions = React.useMemo(
    () =>
      createClockOptions(
        t("clock.pm", { defaultValue: "PM" }),
        buildPieData(true, MOCK_SEGMENTS, resolvedType, resolvedPointTypeStr),
      ),
    [t, resolvedType, resolvedPointTypeStr],
  );

  return (
    <div className="flex items-center justify-around bg-white border-b border-slate-100 py-6">
      <div className="flex flex-col items-center">
        <AChartWrapper highcharts={Highcharts} options={amOptions} />
      </div>
      <div className="flex flex-col items-center">
        <AChartWrapper highcharts={Highcharts} options={pmOptions} />
      </div>
    </div>
  );
};
