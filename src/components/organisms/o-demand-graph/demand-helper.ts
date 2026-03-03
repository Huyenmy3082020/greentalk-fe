import type { DemandResponse } from "@/types";

/**
 * Merge multiple alert level arrays by taking the MAX value at each index
 * @param arrays - Array of alert level arrays from backend (1-5 arrays)
 * @param length - Expected length of the result array (30 or 60)
 * @returns Merged array with max values at each index
 */
export const mergeAlertLevelArrays = (arrays: number[][], length: number): number[] => {
  if (!arrays || arrays.length === 0) {
    return Array(length).fill(-1);
  }

  const result: number[] = [];

  for (let i = 0; i < length; i++) {
    let maxLevel = -1;
    for (const arr of arrays) {
      if (arr && i < arr.length && arr[i] !== undefined) {
        maxLevel = Math.max(maxLevel, arr[i]);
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
 * Sum scalar values with null awareness – returns null when ALL values are null/non-numeric.
 * Returns a number (including 0) when at least one value is a valid number.
 * @param values - Array of scalar values (number | string | null | undefined)
 * @returns Sum of valid values, or null if no valid numeric value exists
 */
export const sumScalarNullable = (
  values: (number | string | null | undefined)[],
): number | null => {
  let sum: number | null = null;
  for (const val of values) {
    if (val !== null && typeof val === "number") {
      sum = (Math.round((sum ?? 0) * 10000) + Math.round(val * 10000)) / 10000;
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
        sum = (Math.round(sum * 10000) + Math.round(arr[i] * 10000)) / 10000;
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
  // Scalar sums (null = all visible points returned null from BE)
  demandAiValueSum: number | null;
  demandAiDesiredValueSum: number | null;
  demandAnticipationValueSum: number | null;
  demandDesiredValueSum: number | null;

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
      demandAiValueSum: null,
      demandAiDesiredValueSum: null,
      demandAnticipationValueSum: null,
      demandDesiredValueSum: null,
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

  // --- Scalar sums (null-aware: returns null when ALL values are null) ---
  let demandAiValueSum = sumScalarNullable([
    data.demandAiValue1,
    data.demandAiValue2,
    data.demandAiValue3,
    data.demandAiValue4,
    data.demandAiValue5,
  ]);
  if (demandAiValueSum !== null) {
    demandAiValueSum = adjustMaxValue(demandAiValueSum, maxValue);
  }

  let demandAiDesiredValueSum = sumScalarNullable([
    data.demandAiDesiredValue1,
    data.demandAiDesiredValue2,
    data.demandAiDesiredValue3,
    data.demandAiDesiredValue4,
    data.demandAiDesiredValue5,
  ]);
  if (demandAiDesiredValueSum !== null) {
    demandAiDesiredValueSum = adjustMaxValue(demandAiDesiredValueSum, maxValue);
  }

  let demandAnticipationValueSum = sumScalarNullable([
    data.demandAnticipationValue1,
    data.demandAnticipationValue2,
    data.demandAnticipationValue3,
    data.demandAnticipationValue4,
    data.demandAnticipationValue5,
  ]);
  if (demandAnticipationValueSum !== null) {
    demandAnticipationValueSum = adjustMaxValue(demandAnticipationValueSum, maxValue);
  }

  // demandDesiredValue: init as null, only sum if first value is numeric (BE may return "－" string)
  let demandDesiredValueSum: number | null = null;
  if (typeof data.demandDesiredValue1 === "number") {
    demandDesiredValueSum = sumScalarNullable([
      data.demandDesiredValue1,
      data.demandDesiredValue2,
      data.demandDesiredValue3,
      data.demandDesiredValue4,
      data.demandDesiredValue5,
    ]);
  }
  if (demandDesiredValueSum !== null) {
    demandDesiredValueSum = adjustMaxValue(demandDesiredValueSum, maxValue);
  }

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
 * Lọc mảng 5 giá trị theo trạng thái hiển thị của từng điểm.
 * Chỉ giữ lại giá trị tại vị trí mà visiblePoints[i] === true, còn lại thay bằng null.
 * @param values - Mảng 5 giá trị (val1..val5)
 * @param visiblePoints - Mảng boolean trạng thái bật/tắt mỗi điểm
 * @returns Mảng đã lọc (giá trị tắt → null)
 */
const filterByVisibility = <T>(values: T[], visiblePoints: boolean[]): (T | null)[] => {
  return values.map((val, i) => (visiblePoints[i] ? val : null));
};

/**
 * Lọc mảng dữ liệu biểu đồ (number[] | null) theo trạng thái hiển thị.
 * @param arrays - Mảng 5 mảng dữ liệu (array1..array5)
 * @param visiblePoints - Mảng boolean trạng thái bật/tắt mỗi điểm
 * @returns Mảng đã lọc (điểm tắt → null)
 */
const filterArraysByVisibility = (
  arrays: (number[] | null | undefined)[],
  visiblePoints: boolean[],
): (number[] | null)[] => {
  return arrays.map((arr, i) => (visiblePoints[i] ? (arr ?? null) : null));
};

/**
 * Tính tổng các giá trị demand CHỈ từ các điểm đang hiển thị (visible).
 * Giống logic `aryGraphVisiblePi` trong code JS gốc:
 * - Nếu tất cả điểm đều tắt → scalar = null, array = [] → biểu đồ không vẽ, card hiện "－"
 * - Nếu ít nhất 1 điểm bật → tính tổng bình thường (bao gồm cả kết quả = 0)
 *
 * @param data - DemandResponse từ backend
 * @param visiblePoints - Mảng boolean cho 5 điểm [point1, point2, ..., point5]
 * @returns DemandComputedSums với giá trị đã lọc theo visibility
 */
export const computeDemandSumsFiltered = (
  data: DemandResponse | undefined,
  visiblePoints: boolean[],
): DemandComputedSums => {
  // Không có data → trả null cho tất cả
  if (!data) {
    return {
      demandAiValueSum: null,
      demandAiDesiredValueSum: null,
      demandAnticipationValueSum: null,
      demandDesiredValueSum: null,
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

  // --- Scalar sums (chỉ cộng điểm đang bật) ---
  let demandAiValueSum = sumScalarNullable(
    filterByVisibility(
      [
        data.demandAiValue1,
        data.demandAiValue2,
        data.demandAiValue3,
        data.demandAiValue4,
        data.demandAiValue5,
      ],
      visiblePoints,
    ),
  );
  if (demandAiValueSum !== null) {
    demandAiValueSum = adjustMaxValue(demandAiValueSum, maxValue);
  }

  let demandAiDesiredValueSum = sumScalarNullable(
    filterByVisibility(
      [
        data.demandAiDesiredValue1,
        data.demandAiDesiredValue2,
        data.demandAiDesiredValue3,
        data.demandAiDesiredValue4,
        data.demandAiDesiredValue5,
      ],
      visiblePoints,
    ),
  );
  if (demandAiDesiredValueSum !== null) {
    demandAiDesiredValueSum = adjustMaxValue(demandAiDesiredValueSum, maxValue);
  }

  let demandAnticipationValueSum = sumScalarNullable(
    filterByVisibility(
      [
        data.demandAnticipationValue1,
        data.demandAnticipationValue2,
        data.demandAnticipationValue3,
        data.demandAnticipationValue4,
        data.demandAnticipationValue5,
      ],
      visiblePoints,
    ),
  );
  if (demandAnticipationValueSum !== null) {
    demandAnticipationValueSum = adjustMaxValue(demandAnticipationValueSum, maxValue);
  }

  // demandDesiredValue: chỉ tính nếu giá trị đầu tiên là số (BE có thể trả "－")
  let demandDesiredValueSum: number | null = null;
  const filteredDesired = filterByVisibility(
    [
      data.demandDesiredValue1,
      data.demandDesiredValue2,
      data.demandDesiredValue3,
      data.demandDesiredValue4,
      data.demandDesiredValue5,
    ],
    visiblePoints,
  );
  // Kiểm tra xem có ít nhất 1 giá trị là số không
  const hasNumericDesired = filteredDesired.some((v) => v !== null && typeof v === "number");
  if (hasNumericDesired) {
    demandDesiredValueSum = sumScalarNullable(filteredDesired);
  }
  if (demandDesiredValueSum !== null) {
    demandDesiredValueSum = adjustMaxValue(demandDesiredValueSum, maxValue);
  }

  // --- Array sums (chỉ cộng mảng của điểm đang bật) ---
  const aryDemandPiValueSum = adjustMaxValueAry(
    sumArrayValues(
      filterArraysByVisibility(
        [
          data.arrayPiValue1,
          data.arrayPiValue2,
          data.arrayPiValue3,
          data.arrayPiValue4,
          data.arrayPiValue5,
        ],
        visiblePoints,
      ),
    ),
    maxValue,
  );

  const aryDemandAnticipationSum = adjustMaxValueAry(
    sumArrayValues(
      filterArraysByVisibility(
        [
          data.arrayAnticipation1,
          data.arrayAnticipation2,
          data.arrayAnticipation3,
          data.arrayAnticipation4,
          data.arrayAnticipation5,
        ],
        visiblePoints,
      ),
    ),
    maxValue,
  );

  const aryDemandDesiredSum = adjustMaxValueAry(
    sumArrayValues(
      filterArraysByVisibility(
        [
          data.arrayDesired1,
          data.arrayDesired2,
          data.arrayDesired3,
          data.arrayDesired4,
          data.arrayDesired5,
        ],
        visiblePoints,
      ),
    ),
    maxValue,
  );

  const aryDemandAiValueSum = adjustMaxValueAry(
    sumArrayValues(
      filterArraysByVisibility(
        [
          data.arrayAiValue1,
          data.arrayAiValue2,
          data.arrayAiValue3,
          data.arrayAiValue4,
          data.arrayAiValue5,
        ],
        visiblePoints,
      ),
    ),
    maxValue,
  );

  const aryAlertLv1ValueSum = adjustMaxValueAry(
    sumArrayValues(
      filterArraysByVisibility(
        [
          data.arrayAlertLv1Value1,
          data.arrayAlertLv1Value2,
          data.arrayAlertLv1Value3,
          data.arrayAlertLv1Value4,
          data.arrayAlertLv1Value5,
        ],
        visiblePoints,
      ),
    ),
    maxValue,
  );

  const aryAlertLv2ValueSum = adjustMaxValueAry(
    sumArrayValues(
      filterArraysByVisibility(
        [
          data.arrayAlertLv2Value1,
          data.arrayAlertLv2Value2,
          data.arrayAlertLv2Value3,
          data.arrayAlertLv2Value4,
          data.arrayAlertLv2Value5,
        ],
        visiblePoints,
      ),
    ),
    maxValue,
  );

  const aryAlertLv3ValueSum = adjustMaxValueAry(
    sumArrayValues(
      filterArraysByVisibility(
        [
          data.arrayAlertLv3Value1,
          data.arrayAlertLv3Value2,
          data.arrayAlertLv3Value3,
          data.arrayAlertLv3Value4,
          data.arrayAlertLv3Value5,
        ],
        visiblePoints,
      ),
    ),
    maxValue,
  );

  const aryAlertLv4ValueSum = adjustMaxValueAry(
    sumArrayValues(
      filterArraysByVisibility(
        [
          data.arrayAlertLv4Value1,
          data.arrayAlertLv4Value2,
          data.arrayAlertLv4Value3,
          data.arrayAlertLv4Value4,
          data.arrayAlertLv4Value5,
        ],
        visiblePoints,
      ),
    ),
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
 * Compute the sum of alertLvXValue1-5 for each alert level (1-4),
 * filtering out hidden points based on visiblePoints state.
 * @param data - DemandResponse data from backend
 * @param visiblePoints - Boolean array for 5 points (true = visible, false = hidden)
 * @returns Record mapping level (1-4) to the sum of its visible scalar values
 */
export const computeAlertLevelSums = (
  data?: DemandResponse,
  visiblePoints: boolean[] = [],
): Record<number, number | null> => {
  if (!data) return {};

  return {
    1: sumScalarNullable(
      filterByVisibility(
        [
          data.alertLv1Value1,
          data.alertLv1Value2,
          data.alertLv1Value3,
          data.alertLv1Value4,
          data.alertLv1Value5,
        ],
        visiblePoints,
      ),
    ),
    2: sumScalarNullable(
      filterByVisibility(
        [
          data.alertLv2Value1,
          data.alertLv2Value2,
          data.alertLv2Value3,
          data.alertLv2Value4,
          data.alertLv2Value5,
        ],
        visiblePoints,
      ),
    ),
    3: sumScalarNullable(
      filterByVisibility(
        [
          data.alertLv3Value1,
          data.alertLv3Value2,
          data.alertLv3Value3,
          data.alertLv3Value4,
          data.alertLv3Value5,
        ],
        visiblePoints,
      ),
    ),
    4: sumScalarNullable(
      filterByVisibility(
        [
          data.alertLv4Value1,
          data.alertLv4Value2,
          data.alertLv4Value3,
          data.alertLv4Value4,
          data.alertLv4Value5,
        ],
        visiblePoints,
      ),
    ),
  };
};
/**
 * Calculate the rounded time to the nearest 30 minutes (floor), shifted back by 30 minutes
 * Example: cycle 10:00-10:30 → "09:30", cycle 10:30-11:00 → "10:00"
 * @param date - The date to round (defaults to current time)
 * @returns Time string in "HH:mm" format
 */
export function getRoundedTime30(date: Date = new Date()): string {
  const shifted = new Date(date.getTime() - 30 * 60 * 1000);
  const hours = shifted.getHours();
  const minutes = shifted.getMinutes();
  const roundedMinutes = minutes < 30 ? "00" : "30";
  const formattedHours = hours.toString().padStart(2, "0");
  return `${formattedHours}:${roundedMinutes}`;
}

/**
 * Calculate the rounded time to the nearest 60 minutes (floor), shifted back by 60 minutes
 * Example: cycle 7:00-8:00 → "06:00", cycle 8:00-9:00 → "07:00"
 * @param date - The date to round (defaults to current time)
 * @returns Time string in "HH:mm" format
 */
export function getRoundedTime60(date: Date = new Date()): string {
  const shifted = new Date(date.getTime() - 60 * 60 * 1000);
  const hours = shifted.getHours();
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
  const matchedTime = timeOptions.find((option) => option.includes(currentTime));
  return matchedTime || timeOptions[0] || "";
}
