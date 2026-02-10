/**
 * Mock data simulating the legacy API structure for hourly electricity usage.
 * Structure matches: pointId, pointName, arrayPulseDataHourly,
 * arrayPulseDataHourlyDataDate, compensationData, unitElectric
 */

import type { ODPowerData } from "@/types";

function generateMockData(days: number = 10): ODPowerData {
  const pointId = 1;
  const pointName = "本社ビル 1F 電力メーター";
  const unitElectric = "kWh";

  const now = new Date();
  const arrayPulseDataHourly = [];
  const arrayPulseDataHourlyDataDate: string[] = [];
  const compensationData: number[] = [];

  // Generate data going back `days` days
  const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, 0, 0, 0);

  // Define hours to skip (simulate lost data) — only apply when range includes those day offsets
  const skipHourRanges: { dayOffset: number; startHour: number; endHour: number }[] = [
    { dayOffset: 3, startHour: 5, endHour: 8 }, // Skip 05:00-08:00 on day 3
    { dayOffset: 7, startHour: 14, endHour: 17 }, // Skip 14:00-17:00 on day 7
  ].filter((range) => range.dayOffset < days);

  const currentDate = new Date(startDate);
  const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0);

  while (currentDate <= endDate) {
    const dayOffset = Math.floor((currentDate.getTime() - startDate.getTime()) / 86400000);
    const currentHour = currentDate.getHours();

    // Check if this hour should be skipped
    const shouldSkip = skipHourRanges.some(
      (range) =>
        dayOffset === range.dayOffset &&
        currentHour >= range.startHour &&
        currentHour < range.endHour,
    );

    if (!shouldSkip) {
      const yyyy = currentDate.getFullYear();
      const mm = String(currentDate.getMonth() + 1).padStart(2, "0");
      const dd = String(currentDate.getDate()).padStart(2, "0");
      const hh = String(currentDate.getHours()).padStart(2, "0");
      const dateStr = `${yyyy}/${mm}/${dd} ${hh}:00:00`;

      let baseValue: number;
      if (currentHour >= 8 && currentHour <= 18) {
        baseValue = 15 + Math.random() * 30;
      } else if (currentHour >= 6 && currentHour <= 20) {
        baseValue = 8 + Math.random() * 12;
      } else {
        baseValue = 3 + Math.random() * 7;
      }

      const dayVariation = 1 + Math.sin(dayOffset * 0.5) * 0.2;
      const value = Math.round(baseValue * dayVariation * 100) / 100;

      arrayPulseDataHourly.push({ pointId, pulseValueHour: value });
      arrayPulseDataHourlyDataDate.push(dateStr);
      compensationData.push(value);
    }

    currentDate.setHours(currentDate.getHours() + 1);
  }

  return {
    pointId,
    pointName,
    arrayPulseDataHourly,
    arrayPulseDataHourlyDataDate,
    compensationData,
    unitElectric,
    ngReason: "success",
  };
}

/** Pre-generated datasets for different day ranges */
export const mockElectricData = generateMockData(10);
export const mockElectricData2Days = generateMockData(2);
export const mockElectricData5Days = generateMockData(5);
export const mockElectricData7Days = generateMockData(7);
