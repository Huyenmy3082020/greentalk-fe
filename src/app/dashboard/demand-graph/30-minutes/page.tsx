"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Subtitle1 } from "@/components/atoms/a-typography";
import {
  ODemandGraphChart,
  ODemandGraphControls,
  ODemandGraphInfoCards,
  ODemandGraphStatusStrip,
  type DemandStatusItem,
} from "@/components/organisms/o-demand-graph";

// Mock data - will be replaced with API data
const mockCycleInfo = {
  date: "2025年12月11日",
  startTime: "18:00",
  endTime: "18:30",
};

const mockMetrics = {
  predictedDemand: 562265,
  targetDemand: 562265,
  currentInstant: 562265,
  targetInstant: 562265,
};

const mockStatuses: DemandStatusItem[] = [
  { type: "normal", width: "10%" },
  { type: "level1", width: "5%" },
  { type: "level2", width: "5%" },
  { type: "level3", width: "5%" },
  { type: "level4", width: "5%" },
  { type: "failed", width: "5%" },
  { type: "normal", width: "15%" },
  { type: "level2", width: "5%" },
  { type: "level1", width: "5%" },
  { type: "normal", width: "10%" },
  { type: "failed", width: "5%" },
  { type: "level4", width: "5%" },
  { type: "normal", width: "20%" },
];

const timeOptions = [
  { value: "17:00", label: "17:00" },
  { value: "17:30", label: "17:30" },
  { value: "18:00", label: "18:00" },
];

export default function DemandGraph30MinutesPage() {
  const { t } = useTranslation("demand-graph");
  const [timeMode, setTimeMode] = useState<"current" | "past">("current");
  const [selectedTime, setSelectedTime] = useState("17:00");

  const handlePointSelectClick = () => {
    // TODO: Open point selection dialog
  };

  const handleDisplayClick = () => {
    // TODO: Fetch and display graph data
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Info Cards */}
      <ODemandGraphInfoCards duration={30} cycleInfo={mockCycleInfo} metrics={mockMetrics} />

      {/* Chart Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm space-y-4">
        <Subtitle1 className="text-foreground">{t("trendGraph")}</Subtitle1>

        {/* Controls */}
        <ODemandGraphControls
          timeMode={timeMode}
          selectedTime={selectedTime}
          timeOptions={timeOptions}
          onTimeModeChange={setTimeMode}
          onTimeChange={setSelectedTime}
          onDisplayClick={handleDisplayClick}
          onPointSelectClick={handlePointSelectClick}
        />

        {/* Chart */}
        <ODemandGraphChart duration={30} />
      </div>

      {/* Status Strip */}
      <ODemandGraphStatusStrip statuses={mockStatuses} />
    </div>
  );
}
