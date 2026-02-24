import type { TrendSeriesConfig } from "@/components/organisms/o-trend-graph";

// ── Series colors matching Figma ──────────────────────────────
export const SERIES_COLORS = [
  "#00c950", // テスト1: green (Figma: green/500)
  "#14b8a6", // テスト2: teal  (Figma: teal/500)
  "#3b82f6", // テスト3: blue  (Figma: blue/500)
  "#84cc16", // テスト4: lime  (Figma: lime/500)
  "#f59e0b", // テスト5: amber
  "#ef4444", // テスト6: red
  "#8b5cf6", // テスト7: violet
  "#ec4899", // テスト8: pink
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
export const generateMockSeriesData = (): TrendSeriesConfig[] => {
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
      hasData: true,
      naData: [],
      data: makeData(120000, 60000, 80, 0),
    },
    {
      name: "テスト2",
      color: SERIES_COLORS[1],
      unit: "kW",
      hasData: true,
      naData: [],
      data: makeData(130000, 70000, 100, Math.PI / 3),
    },
    {
      name: "テスト3",
      color: SERIES_COLORS[2],
      unit: "A",
      hasData: true,
      naData: [],
      data: makeData(1000, 700, 60, Math.PI / 2),
    },
    {
      name: "テスト4",
      color: SERIES_COLORS[3],
      unit: "V",
      hasData: true,
      naData: [],
      data: makeData(10000, 7000, 90, Math.PI),
    },
    {
      name: "テスト5",
      color: SERIES_COLORS[4],
      unit: "V",
      hasData: true,
      naData: [],
      data: makeData(10000, 7000, 90, Math.PI),
    },
    {
      name: "テスト6",
      color: SERIES_COLORS[5],
      unit: "V",
      hasData: true,
      naData: [],
      data: makeData(10000, 7000, 90, Math.PI),
    },
    {
      name: "テスト7",
      color: SERIES_COLORS[6],
      unit: "V",
      hasData: true,
      naData: [],
      data: makeData(10000, 7000, 90, Math.PI),
    },
    {
      name: "テスト8",
      color: SERIES_COLORS[7],
      unit: "V",
      hasData: true,
      naData: [],
      data: makeData(10000, 7000, 90, Math.PI),
    },
  ];
};

// ── Data cards with latest values ─────────────────────────────
export const MOCK_DATA_CARDS = [
  { label: "テスト1", value: "17123.5kW", color: SERIES_COLORS[0] },
  { label: "テスト2", value: "15000kW", color: SERIES_COLORS[1] },
  { label: "テスト3", value: "500A", color: SERIES_COLORS[2] },
  { label: "テスト4", value: "10580V", color: SERIES_COLORS[3] },
  { label: "テスト5", value: "8200kW", color: SERIES_COLORS[4] },
  { label: "テスト6", value: "3250A", color: SERIES_COLORS[5] },
  { label: "テスト7", value: "22000V", color: SERIES_COLORS[6] },
  { label: "テスト8", value: "4500kW", color: SERIES_COLORS[7] },
];
