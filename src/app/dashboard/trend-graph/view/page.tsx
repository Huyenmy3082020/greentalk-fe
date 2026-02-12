"use client";

import { useMemo, useState } from "react";

import {
  OTrendGraphChart,
  OTrendGraphControls,
  OTrendGraphDataCards,
  type TrendSeriesConfig,
} from "@/components/organisms/o-trend-graph";

// ── Series colors matching Figma ──────────────────────────────
const SERIES_COLORS = [
  "#00c950", // テスト1: green (Figma: green/500)
  "#14b8a6", // テスト2: teal  (Figma: teal/500)
  "#3b82f6", // テスト3: blue  (Figma: blue/500)
  "#84cc16", // テスト4: lime  (Figma: lime/500)
];

// ── Mock data generator following docs.md logic ──────────────
/**
 * Generate realistic trend data for 4 series:
 * - テスト1 (kW): 50,000 – 180,000 range (power consumption)
 * - テスト2 (kW): 60,000 – 200,000 range (power generation)
 * - テスト3 (A):  200 – 1,800 range   (current)
 * - テスト4 (V):  3,000 – 18,000 range (voltage)
 *
 * Points 1-4 all on LEFT per docs.md (index 0-3 < 4 → opposite: false)
 * But Figma shows Points 3-4 on RIGHT, so we expose yGroupMode for flexibility.
 *
 * Time range: ~3 hours of data at 10-second intervals
 * Navigator shows full range, chart zooms to last 10 minutes by default
 */
const generateMockSeriesData = (): TrendSeriesConfig[] => {
  const now = Date.now();
  const intervalMs = 10_000; // 10 seconds
  const totalPoints = 1080; // 3 hours = 10800s / 10s = 1080 points

  const wave = (
    i: number,
    base: number,
    amplitude: number,
    frequency: number,
    phase: number,
  ): number => {
    // Smooth compound sine — no random noise
    const primary = Math.sin((i / frequency) * Math.PI * 2 + phase);
    const secondary = 0.3 * Math.sin((i / frequency) * Math.PI * 4 + phase + 1);
    return base + amplitude * (primary + secondary);
  };

  const makeData = (
    base: number,
    amplitude: number,
    frequency: number,
    phase: number,
  ): [number, number][] =>
    Array.from({ length: totalPoints }, (_, i) => [
      now - (totalPoints - i) * intervalMs,
      Math.round(wave(i, base, amplitude, frequency, phase)),
    ]);

  return [
    {
      name: "テスト1",
      color: SERIES_COLORS[0],
      unit: "kW",
      data: makeData(120000, 60000, 80, 0),
    },
    {
      name: "テスト2",
      color: SERIES_COLORS[1],
      unit: "kW",
      data: makeData(130000, 70000, 100, Math.PI / 3),
    },
    {
      name: "テスト3",
      color: SERIES_COLORS[2],
      unit: "A",
      data: makeData(1000, 700, 60, Math.PI / 2),
    },
    {
      name: "テスト4",
      color: SERIES_COLORS[3],
      unit: "V",
      data: makeData(10000, 7000, 90, Math.PI),
    },
  ];
};

// ── Data cards with latest values ─────────────────────────────
const MOCK_DATA_CARDS = [
  { label: "テスト1", value: "17123.5kW", color: SERIES_COLORS[0] },
  { label: "テスト2", value: "15000kW", color: SERIES_COLORS[1] },
  { label: "テスト3", value: "500A", color: SERIES_COLORS[2] },
  { label: "テスト4", value: "10580V", color: SERIES_COLORS[3] },
];

export default function TrendGraphPage() {
  const [timeMode, setTimeMode] = useState<"current" | "past">("current");
  const [selectedTime, setSelectedTime] = useState("");
  const [openPointSelectPopup, setOpenPointSelectPopup] = useState(false);
  const [displayMethod, setDisplayMethod] = useState<"pointSelect" | "pointGroup">("pointSelect");
  const [selectedPointGroup, setSelectedPointGroup] = useState("");

  const mockSeriesData = useMemo(() => generateMockSeriesData(), []);

  const handleDisplayClick = () => {
    // TODO: API refetch
  };

  const pointGroupOptions = [{ value: "1", label: "サブグループテスト用1" }];

  return (
    <div className="flex flex-col gap-4">
      {/* Controls */}
      <OTrendGraphControls
        timeMode={timeMode}
        selectedTime={selectedTime}
        timeOptions={[]}
        onTimeModeChange={setTimeMode}
        onTimeChange={setSelectedTime}
        onDisplayClick={handleDisplayClick}
        openPointSelectPopup={openPointSelectPopup}
        setOpenPointSelectPopup={setOpenPointSelectPopup}
        lastUpdatedDate="2025-12-11"
        lastUpdatedTime="18:10:00"
        displayMethod={displayMethod}
        onDisplayMethodChange={setDisplayMethod}
        pointGroupOptions={pointGroupOptions}
        selectedPointGroup={selectedPointGroup}
        onPointGroupChange={setSelectedPointGroup}
      />

      {/* Data Cards */}
      <OTrendGraphDataCards cards={MOCK_DATA_CARDS} />

      {/* Chart — "point" mode: each series has its own Y axis */}
      <OTrendGraphChart seriesData={mockSeriesData} yGroupMode="point" />
    </div>
  );
}
