/**
 * Mock data for DemandResponse with 5 stacked points.
 * All values are fixed (no random) for consistent testing.
 *
 * Point structure:
 * - Pi Values (arrayPiValue1~5) → Actual demand (stacked column)
 * - Anticipation (aryDemandAnticipationSum) → Predicted demand (stacked column hat)
 * - Desired (arrayDesired1~5) → Target demand (spline)
 * - AI Values (arrayAiValue1~5) → Instant value (spline)
 * - Alert Levels 1-4 → Alarm thresholds (lines)
 */

import type { DemandTimeResponse } from "@/types";

// Helper: generate HHMM array for 30-minute cycle starting from 10:00
const generateHHMM = (count: number): string[] =>
  Array.from({ length: count }, (_, i) => {
    const totalMinutes = 10 * 60 + i;
    const h = Math.floor(totalMinutes / 60)
      .toString()
      .padStart(2, "0");
    const m = (totalMinutes % 60).toString().padStart(2, "0");
    return `${h}:${m}`;
  });

const ARRAY_LENGTH = 30;

// Fixed Pi Value arrays per point (actual demand — stacked column body)
const piValue1 = [
  75, 78, 80, 77, 82, 85, 83, 80, 78, 76, 79, 81, 84, 86, 83, 80, 77, 75, 73, 70, 68, 65, 62, 60,
  58, 55, 52, 50, 48, 45,
];
const piValue2 = [
  55, 57, 58, 56, 60, 62, 61, 58, 56, 54, 57, 59, 61, 63, 60, 58, 56, 54, 52, 50, 48, 46, 44, 42,
  40, 38, 36, 34, 32, 30,
];
const piValue3 = [
  40, 42, 43, 41, 44, 46, 45, 43, 41, 39, 42, 43, 45, 47, 44, 42, 40, 38, 36, 34, 33, 31, 29, 28,
  26, 25, 23, 22, 20, 18,
];
const piValue4 = [
  28, 29, 30, 28, 31, 33, 32, 30, 29, 27, 29, 30, 32, 34, 31, 29, 28, 26, 25, 23, 22, 20, 19, 18,
  16, 15, 14, 13, 12, 10,
];
const piValue5 = [
  20, 21, 22, 20, 23, 24, 23, 22, 21, 19, 21, 22, 23, 25, 22, 21, 20, 18, 17, 16, 15, 13, 12, 11,
  10, 9, 8, 7, 6, 5,
];

// Fixed Anticipation arrays per point (predicted demand — stacked column hat)
const anticipation1 = [
  20, 20, 19, 21, 18, 15, 17, 20, 22, 24, 21, 19, 16, 14, 17, 20, 23, 25, 27, 30, 32, 35, 38, 40,
  42, 45, 48, 50, 52, 55,
];
const anticipation2 = [
  15, 15, 14, 16, 13, 11, 12, 15, 16, 18, 15, 14, 12, 10, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31,
  33, 35, 37, 39, 41, 43,
];
const anticipation3 = [
  12, 12, 11, 13, 10, 8, 9, 12, 13, 14, 12, 11, 9, 7, 10, 12, 14, 16, 18, 20, 21, 23, 25, 26, 28,
  29, 31, 32, 34, 36,
];
const anticipation4 = [
  8, 8, 7, 9, 6, 5, 6, 8, 9, 10, 8, 7, 6, 4, 7, 8, 10, 12, 13, 15, 16, 18, 19, 20, 22, 23, 24, 25,
  26, 28,
];
const anticipation5 = [
  6, 6, 5, 7, 4, 3, 4, 6, 7, 8, 6, 5, 4, 3, 5, 6, 8, 9, 10, 12, 13, 14, 15, 16, 18, 19, 20, 21, 22,
  24,
];

// Fixed AI Value arrays per point (instant value — spline line)
const aiValue1 = [
  80, 82, 84, 81, 86, 88, 86, 83, 81, 79, 82, 84, 87, 89, 86, 83, 80, 78, 76, 73, 71, 68, 65, 63,
  61, 58, 55, 53, 51, 48,
];
const aiValue2 = [
  58, 60, 61, 59, 63, 65, 64, 61, 59, 57, 60, 62, 64, 66, 63, 61, 59, 57, 55, 53, 51, 49, 47, 45,
  43, 41, 39, 37, 35, 33,
];
const aiValue3 = [
  45, 47, 48, 46, 49, 51, 50, 48, 46, 44, 47, 48, 50, 52, 49, 47, 45, 43, 41, 39, 38, 36, 34, 33,
  31, 30, 28, 27, 25, 23,
];
const aiValue4 = [
  32, 33, 34, 32, 35, 37, 36, 34, 33, 31, 33, 34, 36, 38, 35, 33, 32, 30, 29, 27, 26, 24, 23, 22,
  20, 19, 18, 17, 16, 14,
];
const aiValue5 = [
  25, 26, 27, 25, 28, 29, 28, 27, 26, 24, 26, 27, 28, 30, 27, 26, 25, 23, 22, 21, 20, 18, 17, 16,
  15, 14, 13, 12, 11, 10,
];

// Fixed Desired arrays per point (target — spline line with diamond marker)
const fill = (v: number) => Array(ARRAY_LENGTH).fill(v) as number[];
const desired1 = fill(100);
const desired2 = fill(75);
const desired3 = fill(60);
const desired4 = fill(45);
const desired5 = fill(35);

// Fixed Alert Level arrays per point (constant thresholds)
// Sum targets: Lv1≈250, Lv2≈300, Lv3≈350, Lv4≈400 (all below maxValue=500)
const alertLv1_1 = fill(70);
const alertLv1_2 = fill(55);
const alertLv1_3 = fill(45);
const alertLv1_4 = fill(40);
const alertLv1_5 = fill(40);
const alertLv2_1 = fill(80);
const alertLv2_2 = fill(65);
const alertLv2_3 = fill(55);
const alertLv2_4 = fill(50);
const alertLv2_5 = fill(50);
const alertLv3_1 = fill(90);
const alertLv3_2 = fill(75);
const alertLv3_3 = fill(65);
const alertLv3_4 = fill(60);
const alertLv3_5 = fill(60);
const alertLv4_1 = fill(100);
const alertLv4_2 = fill(85);
const alertLv4_3 = fill(75);
const alertLv4_4 = fill(70);
const alertLv4_5 = fill(70);

export const mockDemandResponse: DemandTimeResponse = {
  ngReason: "",

  // --- Date/Time ---
  demandYear: "2026",
  demandMonth: "02",
  demandDay: "13",
  demandHourFrom: "10",
  demandHourTo: "10",
  demandMinuteFrom: "00",
  demandMinuteTo: "30",
  arrayDemandHHMM: generateHHMM(ARRAY_LENGTH),

  // --- Point Info (5 points) ---
  arrayPointName: ["積算電力量A", "積算電力量B", "積算電力量C", "積算電力量D", "積算電力量E"],
  arrayPointUnitBase: ["kW", "kW", "kW", "kW", "kW"],
  arrayPointUnitProp: ["kWh", "kWh", "kWh", "kWh", "kWh"],
  viewImageChangeFlag: "0",

  // --- Max Values ---
  maxValue1: 500,
  maxValue2: 500,
  maxValue3: 500,
  maxValue4: 500,
  maxValue5: 500,

  // --- AI Values (Scalar) ---
  demandAiValue1: 85,
  demandAiValue2: 62,
  demandAiValue3: 48,
  demandAiValue4: 35,
  demandAiValue5: 27,

  demandAiDesiredValue1: 90,
  demandAiDesiredValue2: 70,
  demandAiDesiredValue3: 55,
  demandAiDesiredValue4: 40,
  demandAiDesiredValue5: 30,

  // AI Value Arrays
  arrayAiValue1: aiValue1,
  arrayAiValue2: aiValue2,
  arrayAiValue3: aiValue3,
  arrayAiValue4: aiValue4,
  arrayAiValue5: aiValue5,

  // --- Anticipation (Scalar) ---
  demandAnticipationValue1: 95,
  demandAnticipationValue2: 72,
  demandAnticipationValue3: 55,
  demandAnticipationValue4: 42,
  demandAnticipationValue5: 30,

  // Anticipation Arrays
  arrayAnticipation1: anticipation1,
  arrayAnticipation2: anticipation2,
  arrayAnticipation3: anticipation3,
  arrayAnticipation4: anticipation4,
  arrayAnticipation5: anticipation5,

  // --- Desired (Scalar) ---
  demandDesiredValue1: 100,
  demandDesiredValue2: 75,
  demandDesiredValue3: 60,
  demandDesiredValue4: 45,
  demandDesiredValue5: 35,

  // Desired Arrays
  arrayDesired1: desired1,
  arrayDesired2: desired2,
  arrayDesired3: desired3,
  arrayDesired4: desired4,
  arrayDesired5: desired5,

  // --- PI Values (Actual demand — stacked column body) ---
  arrayPiValue1: piValue1,
  arrayPiValue2: piValue2,
  arrayPiValue3: piValue3,
  arrayPiValue4: piValue4,
  arrayPiValue5: piValue5,

  // --- Alert Level Scalars ---
  alertLv1Value1: 70,
  alertLv1Value2: 55,
  alertLv1Value3: 45,
  alertLv1Value4: 40,
  alertLv1Value5: 40,
  alertLv2Value1: 80,
  alertLv2Value2: 65,
  alertLv2Value3: 55,
  alertLv2Value4: 50,
  alertLv2Value5: 50,
  alertLv3Value1: 90,
  alertLv3Value2: 75,
  alertLv3Value3: 65,
  alertLv3Value4: 60,
  alertLv3Value5: 60,
  alertLv4Value1: 100,
  alertLv4Value2: 85,
  alertLv4Value3: 75,
  alertLv4Value4: 70,
  alertLv4Value5: 70,

  // Alert Level Arrays
  arrayAlertLv1Value1: alertLv1_1,
  arrayAlertLv1Value2: alertLv1_2,
  arrayAlertLv1Value3: alertLv1_3,
  arrayAlertLv1Value4: alertLv1_4,
  arrayAlertLv1Value5: alertLv1_5,
  arrayAlertLv2Value1: alertLv2_1,
  arrayAlertLv2Value2: alertLv2_2,
  arrayAlertLv2Value3: alertLv2_3,
  arrayAlertLv2Value4: alertLv2_4,
  arrayAlertLv2Value5: alertLv2_5,
  arrayAlertLv3Value1: alertLv3_1,
  arrayAlertLv3Value2: alertLv3_2,
  arrayAlertLv3Value3: alertLv3_3,
  arrayAlertLv3Value4: alertLv3_4,
  arrayAlertLv3Value5: alertLv3_5,
  arrayAlertLv4Value1: alertLv4_1,
  arrayAlertLv4Value2: alertLv4_2,
  arrayAlertLv4Value3: alertLv4_3,
  arrayAlertLv4Value4: alertLv4_4,
  arrayAlertLv4Value5: alertLv4_5,

  // --- Alert Level Status ---
  arrayAlertLevel1: [...fill(21).map(() => 0), 1, 1, 1, 1, 1, 1, 1, 1, 1],
  arrayAlertLevel2: [...fill(23).map(() => 0), 1, 1, 1, 1, 1, 1, 1],
  arrayAlertLevel3: [...fill(25).map(() => 0), 2, 2, 2, 2, 2],
  arrayAlertLevel4: [...fill(26).map(() => 0), 1, 1, 1, 1],
  arrayAlertLevel5: [...fill(28).map(() => 0), 1, 1],
};
