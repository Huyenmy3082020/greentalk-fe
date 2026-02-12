import type { DemandPointSelect, DemandResponse } from "@/types";

/**
 * Merge multiple alert level arrays by taking the MAX value at each index
 * @param arrays - Array of alert level arrays from backend (1-5 arrays)
 * @param length - Expected length of the result array (30 or 60)
 * @returns Merged array with max values at each index
 */
export const mergeAlertLevelArrays = (arrays: number[][], length: number): number[] => {
  if (!arrays || arrays.length === 0) {
    return Array(length).fill(0);
  }

  const result: number[] = [];

  for (let i = 0; i < length; i++) {
    let maxLevel = 0;
    for (const arr of arrays) {
      if (arr && arr[i] !== undefined) {
        maxLevel = Math.max(maxLevel, arr[i]);
      }
      if (arr[i] === undefined) {
        maxLevel = -1;
      }
    }
    result.push(maxLevel);
  }

  return result;
};

/**
 * Sum scalar values across multiple points (using x10000 for floating point precision)
 * Skips null/undefined values
 * @param values - Array of scalar values (number | null | undefined)
 * @returns Sum of valid values
 */
export const sumScalarValues = (values: (number | string | null | undefined)[]): number => {
  let sum = 0;
  for (const val of values) {
    if (val !== null && typeof val === "number") {
      sum = (Math.round(sum * 10000) + Math.round(val * 10000)) / 10000;
    }
  }
  return sum;
};

/**
 * Sum multiple arrays element-wise across points
 * Skips null/undefined arrays
 * @param arrays - Array of number arrays (number[] | null | undefined)
 * @returns Summed array where result[i] = sum of all arrays[j][i]
 */
export const sumArrayValues = (arrays: (number[] | null | undefined)[]): number[] => {
  const validArrays = arrays.filter(
    (arr): arr is number[] => arr !== null && arr !== undefined && arr.length > 0,
  );
  if (validArrays.length === 0) return [];

  const maxLength = Math.max(...validArrays.map((arr) => arr.length));
  const result: number[] = [];

  for (let i = 0; i < maxLength; i++) {
    let sum = 0;
    for (const arr of validArrays) {
      if (arr[i] !== null) {
        sum = (Math.round(sum * 10000) + Math.round(arr[i] * 100000)) / 10000;
      }
    }
    result.push(sum);
  }

  return result;
};

/**
 * Computed sum values from DemandResponse data across 5 points
 */
export interface DemandComputedSums {
  // Scalar sums
  demandAiValueSum: number;
  demandAiDesiredValueSum: number;
  demandAnticipationValueSum: number;
  demandDesiredValueSum: number;

  // Array sums
  aryDemandPiValueSum: number[];
  aryDemandAnticipationSum: number[];
  aryDemandDesiredSum: number[];
  aryDemandAiValueSum: number[];
  aryAlertLv1ValueSum: number[];
  aryAlertLv2ValueSum: number[];
  aryAlertLv3ValueSum: number[];
  aryAlertLv4ValueSum: number[];
}

/**
 * Calculate all sum values from DemandResponse data across 5 points
 * @param data - DemandResponse data from backend
 * @returns All computed sums (scalar + array)
 */
/**
 * Cap value at maxValue if it exceeds it.
 */
/**
 * Cap value at maxValue if it exceeds it.
 */
export const adjustMaxValue = (val: number, maxVal: number): number => {
  if (val > maxVal) return maxVal;
  return val;
};

/**
 * Cap all values in array at maxValue.
 */
export const adjustMaxValueAry = (arr: number[], maxVal: number): number[] => {
  return arr.map((val) => (val > maxVal ? maxVal : val));
};

export const computeDemandSums = (data?: DemandResponse): DemandComputedSums => {
  if (!data) {
    return {
      demandAiValueSum: 0,
      demandAiDesiredValueSum: 0,
      demandAnticipationValueSum: 0,
      demandDesiredValueSum: 0,
      aryDemandPiValueSum: [],
      aryDemandAnticipationSum: [],
      aryDemandDesiredSum: [],
      aryDemandAiValueSum: [],
      aryAlertLv1ValueSum: [],
      aryAlertLv2ValueSum: [],
      aryAlertLv3ValueSum: [],
      aryAlertLv4ValueSum: [],
    };
  }

  const maxValue = data.maxValue1 ?? Infinity;

  // --- Scalar sums ---
  let demandAiValueSum = sumScalarValues([
    data.demandAiValue1,
    data.demandAiValue2,
    data.demandAiValue3,
    data.demandAiValue4,
    data.demandAiValue5,
  ]);
  demandAiValueSum = adjustMaxValue(demandAiValueSum, maxValue);

  let demandAiDesiredValueSum = sumScalarValues([
    data.demandAiDesiredValue1,
    data.demandAiDesiredValue2,
    data.demandAiDesiredValue3,
    data.demandAiDesiredValue4,
    data.demandAiDesiredValue5,
  ]);
  demandAiDesiredValueSum = adjustMaxValue(demandAiDesiredValueSum, maxValue);

  let demandAnticipationValueSum = sumScalarValues([
    data.demandAnticipationValue1,
    data.demandAnticipationValue2,
    data.demandAnticipationValue3,
    data.demandAnticipationValue4,
    data.demandAnticipationValue5,
  ]);
  demandAnticipationValueSum = adjustMaxValue(demandAnticipationValueSum, maxValue);

  let demandDesiredValueSum = 0;
  if (typeof data.demandDesiredValue1 === "number") {
    demandDesiredValueSum = sumScalarValues([
      data.demandDesiredValue1,
      data.demandDesiredValue2,
      data.demandDesiredValue3,
      data.demandDesiredValue4,
      data.demandDesiredValue5,
    ]);
  }
  demandDesiredValueSum = adjustMaxValue(demandDesiredValueSum, maxValue);

  // --- Array sums ---
  const aryDemandPiValueSum = adjustMaxValueAry(
    sumArrayValues([
      data.arrayPiValue1,
      data.arrayPiValue2,
      data.arrayPiValue3,
      data.arrayPiValue4,
      data.arrayPiValue5,
    ]),
    maxValue,
  );

  const aryDemandAnticipationSum = adjustMaxValueAry(
    sumArrayValues([
      data.arrayAnticipation1,
      data.arrayAnticipation2,
      data.arrayAnticipation3,
      data.arrayAnticipation4,
      data.arrayAnticipation5,
    ]),
    maxValue,
  );

  const aryDemandDesiredSum = adjustMaxValueAry(
    sumArrayValues([
      data.arrayDesired1,
      data.arrayDesired2,
      data.arrayDesired3,
      data.arrayDesired4,
      data.arrayDesired5,
    ]),
    maxValue,
  );

  const aryDemandAiValueSum = adjustMaxValueAry(
    sumArrayValues([
      data.arrayAiValue1,
      data.arrayAiValue2,
      data.arrayAiValue3,
      data.arrayAiValue4,
      data.arrayAiValue5,
    ]),
    maxValue,
  );

  const aryAlertLv1ValueSum = adjustMaxValueAry(
    sumArrayValues([
      data.arrayAlertLv1Value1,
      data.arrayAlertLv1Value2,
      data.arrayAlertLv1Value3,
      data.arrayAlertLv1Value4,
      data.arrayAlertLv1Value5,
    ]),
    maxValue,
  );
  const aryAlertLv2ValueSum = adjustMaxValueAry(
    sumArrayValues([
      data.arrayAlertLv2Value1,
      data.arrayAlertLv2Value2,
      data.arrayAlertLv2Value3,
      data.arrayAlertLv2Value4,
      data.arrayAlertLv2Value5,
    ]),
    maxValue,
  );
  const aryAlertLv3ValueSum = adjustMaxValueAry(
    sumArrayValues([
      data.arrayAlertLv3Value1,
      data.arrayAlertLv3Value2,
      data.arrayAlertLv3Value3,
      data.arrayAlertLv3Value4,
      data.arrayAlertLv3Value5,
    ]),
    maxValue,
  );
  const aryAlertLv4ValueSum = adjustMaxValueAry(
    sumArrayValues([
      data.arrayAlertLv4Value1,
      data.arrayAlertLv4Value2,
      data.arrayAlertLv4Value3,
      data.arrayAlertLv4Value4,
      data.arrayAlertLv4Value5,
    ]),
    maxValue,
  );

  return {
    demandAiValueSum,
    demandAiDesiredValueSum,
    demandAnticipationValueSum,
    demandDesiredValueSum,
    aryDemandPiValueSum,
    aryDemandAnticipationSum,
    aryDemandDesiredSum,
    aryDemandAiValueSum,
    aryAlertLv1ValueSum,
    aryAlertLv2ValueSum,
    aryAlertLv3ValueSum,
    aryAlertLv4ValueSum,
  };
};

/**
 * Calculate the rounded time to the nearest 30 minutes (floor)
 * Example: 10:00-10:29 → "10:00", 10:30-10:59 → "10:30"
 * @param date - The date to round (defaults to current time)
 * @returns Time string in "HH:mm" format
 */
export function getRoundedTime30(date: Date = new Date()): string {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const roundedMinutes = minutes < 30 ? "00" : "30";
  const formattedHours = hours.toString().padStart(2, "0");
  return `${formattedHours}:${roundedMinutes}`;
}

/**
 * Calculate the rounded time to the nearest 60 minutes (floor)
 * Example: 10:00-10:59 → "10:00", 11:00-11:59 → "11:00"
 * @param date - The date to round (defaults to current time)
 * @returns Time string in "HH:mm" format
 */
export function getRoundedTime60(date: Date = new Date()): string {
  const hours = date.getHours();
  const formattedHours = hours.toString().padStart(2, "0");
  return `${formattedHours}:00`;
}

/**
 * Find matching time in a list based on the current rounded time
 * @param timeOptions - List of time strings from backend (e.g., ["2026/02/09 10:00", "2026/02/09 10:30"])
 * @param currentTime - Current rounded time (e.g., "10:00")
 * @returns Matched time or the first element if not found
 */
export function findMatchingTime(timeOptions: string[], currentTime: string): string {
  // Find option that contains the current rounded time
  const matchedTime = timeOptions.find((option) => option.includes(currentTime));
  // If not found, return the first element
  return matchedTime || timeOptions[0] || "";
}

/**
 * Filter points that are marked as favorite
 * @param points - List of points
 * @returns List of favorite points
 */
export const getFavoritePoints = (points?: DemandPointSelect[]) => {
  if (!points) return [];
  return points.filter((point) => point.isFavorite);
};
