import type { ODPowerData, ODProcessedPowerData } from "@/types";

/**
 * Parse date string "YYYY/MM/DD HH:mm:ss" into component parts
 * @param dd - Date string in format "YYYY/MM/DD HH:mm:ss"
 * @returns Object with year, month, day, hour, minute as numbers
 */
function splitDate(dd: string) {
  return {
    year: parseInt(dd.substring(0, 4), 10),
    month: parseInt(dd.substring(5, 7), 10),
    day: parseInt(dd.substring(8, 10), 10),
    hour: parseInt(dd.substring(11, 13), 10),
    minute: parseInt(dd.substring(14, 16), 10),
  };
}

/**
 * Compute a new date by adding hours to a base date
 * Used for hourly data iteration
 * @param year - Base year
 * @param month - Base month (1-12)
 * @param day - Base day
 * @param hours - Base hour
 * @param addHours - Hours to add (can be negative)
 * @returns New Date object
 */
function computeDate(
  year: number,
  month: number,
  day: number,
  hours: number,
  addHours: number,
): Date {
  const dt = new Date(year, month - 1, day, hours, 0, 0);
  dt.setTime(dt.getTime() + addHours * 3600000); // 3600000ms = 1 hour
  return dt;
}

/**
 * Compute a new date by adding days to a base date
 * Used for calculating the oldest date to display (typically -10 days)
 * @param year - Base year
 * @param month - Base month (1-12)
 * @param day - Base day
 * @param addDays - Days to add (can be negative)
 * @returns New Date object
 */
function computeDay(year: number, month: number, day: number, addDays: number): Date {
  const dt = new Date(year, month - 1, day, 0, 0, 0);
  dt.setTime(dt.getTime() + addDays * 86400000); // 86400000ms = 1 day
  return dt;
}

/**
 * Calculate number of days between now and a given date string
 * Negative result means the date is in the past
 * @param initDate - Date string in format "YYYY/MM/DD HH:mm:ss"
 * @returns Number of days (negative if in past, positive if in future)
 */
function getNumberOfDays(initDate: string): number {
  const year2 = parseInt(initDate.substring(0, 4), 10);
  const month2 = parseInt(initDate.substring(5, 7), 10);
  const day2 = parseInt(initDate.substring(8, 10), 10);
  const dt1 = new Date();
  const dt2 = new Date(year2, month2 - 1, day2);
  const diff = dt2.getTime() - dt1.getTime();
  return Math.ceil(diff / 86400000); // Convert ms to days and round up
}

/**
 * Create empty chart data when no real data exists.
 * Replicates the legacy behavior: データが存在しない場合、全空データを作成します
 * Creates empty data points spanning from 10 days ago to current time.
 */

export function createEmptyChartData(pointName: string, unit: string): ODProcessedPowerData {
  const now = new Date();
  const emptyData: [number, number][] = [];
  // create empty data going back 10 days
  const startDate = computeDay(now.getFullYear(), now.getMonth() + 1, now.getDate(), -10);
  // fill up to current hour
  const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0);
  let current = new Date(startDate);
  while (current.getTime() <= endDate.getTime()) {
    emptyData.push([current.getTime(), 0]);
    current = computeDate(
      current.getFullYear(),
      current.getMonth() + 1,
      current.getDate(),
      current.getHours(),
      1,
    );
  }
  return {
    seriesData: emptyData,
    lostDataTimestamps: [],
    pointName,
    unit,
  };
}

/**
 * Process raw API data into chart-ready format.
 * Replicates the legacy createPiData / checkLostData / createEmptyData logic.
 *
 * @param data - Raw electric data from API
 * @param timingHourly - Minute threshold for determining current hour (default: 0)
 *                       If current minute > timingHourly, use current hour
 *                       Otherwise use previous hour (for delayed data updates)
 * @returns Processed data ready for Highcharts
 */
export function processPowerData(
  data: ODPowerData,
  timingHourly: number = 0,
): ODProcessedPowerData {
  const {
    pointName,
    arrayPulseDataHourly,
    arrayPulseDataHourlyDataDate,
    compensationData,
    unitElectric,
  } = data;

  // Validate input data
  if (
    !arrayPulseDataHourly ||
    !arrayPulseDataHourlyDataDate ||
    arrayPulseDataHourly.length !== arrayPulseDataHourlyDataDate.length
  ) {
    return createEmptyChartData(pointName, unitElectric);
  }

  // Also handle case where arrays exist but are empty
  if (arrayPulseDataHourly.length === 0) {
    return createEmptyChartData(pointName, unitElectric);
  }

  const now = new Date();
  const piTotalDd: [number, number][] = []; // Main data array: [timestamp, value]
  const lostTimestamps: number[] = []; // Array to track lost data points

  let checkDate: Date | null = null; // Previous data point's date (for gap detection)
  let initDate = ""; // First data point's date string

  /**
   * Create empty data points BEFORE the first actual data point
   * This ensures the chart shows a continuous timeline from -10 days (or initDate) to now
   *
   * Logic:
   * 1. Start from either -10 days ago OR the first data point (whichever is more recent)
   * 2. Fill hourly empty data (value=0) until we reach the first actual data point
   * 3. Skip filling if initDate is not set (prevents duplicate empty data)
   */
  function createEmptyDataBefore(
    firstYear: number,
    firstMonth: number,
    firstDay: number,
    firstHour: number,
  ) {
    let numDays = -10; // Default: start from 10 days ago

    // If we have initDate, calculate days from now to initDate
    // Use the larger value (closer to now) as the starting point
    if (initDate) {
      const days = getNumberOfDays(initDate);
      if (days > numDays) {
        numDays = days;
      }
    }

    // Calculate the oldest date to show on chart
    let oldestDate = computeDay(now.getFullYear(), now.getMonth() + 1, now.getDate(), numDays);

    // The target date is the first actual data point
    const baseDate = new Date(firstYear, firstMonth - 1, firstDay, firstHour, 0, 0);

    // Fill hourly empty data from oldestDate to baseDate
    for (let i = 0; ; i++) {
      const cnt = i === 0 ? 0 : 1; // First iteration: don't add hours, subsequent: add 1 hour
      const dt = computeDate(
        oldestDate.getFullYear(),
        oldestDate.getMonth() + 1,
        oldestDate.getDate(),
        oldestDate.getHours(),
        cnt,
      );

      // Stop when we reach or pass the first actual data point
      if (baseDate.getTime() <= dt.getTime()) break;

      // Only add empty data if initDate is not set
      // This prevents duplicate empty data in the array
      if (!initDate) {
        piTotalDd.push([dt.getTime(), 0]);
      }

      oldestDate = dt; // Move to next hour
    }
  }

  /**
   * Check for lost/missing data between consecutive data points
   * If there's a gap > 1 hour, fill with empty data and mark as lost
   *
   * Logic:
   * 1. Compare current data point timestamp with previous timestamp (checkDate)
   * 2. If gap > 1 hour, fill the gap with hourly empty data (value=0)
   * 3. Mark each filled hour as "lost data" for visual indicators
   *
   * @param currentYear - Current data point's year
   * @param currentMonth - Current data point's month
   * @param currentDay - Current data point's day
   * @param currentHour - Current data point's hour
   * @param index - Current index in data array (skip check if index=0)
   */
  function checkLostData(
    currentYear: number,
    currentMonth: number,
    currentDay: number,
    currentHour: number,
    index: number,
  ) {
    const tmpDate = new Date(currentYear, currentMonth - 1, currentDay, currentHour, 0, 0);

    // Only check if we have a previous date and not at first data point
    if (checkDate !== null && index !== 0) {
      // Calculate what the next hour SHOULD be after previous data point
      let tmpDate2 = computeDate(
        checkDate.getFullYear(),
        checkDate.getMonth() + 1,
        checkDate.getDate(),
        checkDate.getHours(),
        1, // Add 1 hour to previous timestamp
      );

      // If current timestamp is MORE than 1 hour after previous timestamp
      // Fill the gap with empty data points
      while (tmpDate.getTime() > tmpDate2.getTime()) {
        const msecond = tmpDate2.getTime();

        // Mark this timestamp as lost data (for chart markers)
        lostTimestamps.push(msecond);

        // Add empty data point to main array
        piTotalDd.push([msecond, 0]);

        // Move to next hour
        tmpDate2 = computeDate(
          tmpDate2.getFullYear(),
          tmpDate2.getMonth() + 1,
          tmpDate2.getDate(),
          tmpDate2.getHours(),
          1,
        );
      }
    }

    // Remember this timestamp for next iteration's gap check
    checkDate = tmpDate;
  }

  // ===== MAIN PROCESSING LOOP =====
  // Process each data point from the API
  for (let i = 0; i < arrayPulseDataHourly.length; i++) {
    const dd = arrayPulseDataHourlyDataDate[i]; // Date string
    const val = compensationData[i]; // Compensated value

    // Store first data point's date
    if (i === 0) {
      initDate = dd;
    }

    const { year, month, day, hour } = splitDate(dd);

    // Before processing first data point, pad with empty data
    if (i === 0) {
      createEmptyDataBefore(year, month, day, hour);
    }

    // Check for gaps/lost data between this point and previous point
    checkLostData(year, month, day, hour, i);

    // Convert to milliseconds timestamp and add to main data array
    const msecond = new Date(year, month - 1, day, hour, 0, 0).getTime();
    piTotalDd.push([msecond, val]);
  }

  // ===== POST-PROCESSING: Fill data from last point to current time =====
  if (arrayPulseDataHourly.length > 0) {
    // Get the last data point's timestamp
    const lastDd = arrayPulseDataHourlyDataDate[arrayPulseDataHourlyDataDate.length - 1];
    const lastParsed = splitDate(lastDd);
    const lastDataDate = new Date(
      lastParsed.year,
      lastParsed.month - 1,
      lastParsed.day,
      lastParsed.hour,
      0,
      0,
    );

    /**
     * Determine current hour based on timingHourly threshold
     *
     * Example with timingHourly = 30:
     * - If now is 14:45, use hour 14 (45 > 30)
     * - If now is 14:15, use hour 13 (15 < 30, data might not be ready yet)
     *
     * This handles delayed data updates from the API
     */
    let currentHour: number;
    if (now.getMinutes() > timingHourly) {
      currentHour = now.getHours();
    } else {
      currentHour = now.getHours() - 1;
    }

    const tmpLen = piTotalDd.length;

    // Check for lost data between last data point and current time
    // This will update checkDate to current time if there's lost data
    checkLostData(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
      currentHour,
      arrayPulseDataHourly.length,
    );

    /**
     * Determine where to start filling empty data
     *
     * Case 1: If lost data was detected (array length increased)
     *         Start from checkDate (which was updated in checkLostData)
     * Case 2: No lost data detected
     *         Start from 1 hour after last data point
     */
    let fillStart: Date;
    if (piTotalDd.length > tmpLen) {
      // Lost data was added, checkDate is now up-to-date
      fillStart = checkDate!;
    } else {
      // No gap detected, start from next hour after last data point
      fillStart = computeDate(
        lastDataDate.getFullYear(),
        lastDataDate.getMonth() + 1,
        lastDataDate.getDate(),
        lastDataDate.getHours(),
        1,
      );
    }

    // Create target date (current hour, minute/second = 0)
    const nowDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      now.getHours(),
      0,
      0,
    );

    // Fill empty data from fillStart to current hour
    while (fillStart.getTime() <= nowDate.getTime()) {
      piTotalDd.push([fillStart.getTime(), 0]);
      fillStart = computeDate(
        fillStart.getFullYear(),
        fillStart.getMonth() + 1,
        fillStart.getDate(),
        fillStart.getHours(),
        1,
      );
    }
  }

  /**
   * Sort data by timestamp to ensure correct chronological order
   * This is important because:
   * 1. We've added data from multiple sources (empty before, actual data, lost data, empty after)
   * 2. Highcharts requires sorted data for proper rendering
   */
  piTotalDd.sort((a, b) => a[0] - b[0]);

  return {
    seriesData: piTotalDd,
    lostDataTimestamps: lostTimestamps,
    pointName,
    unit: unitElectric,
  };
}

export const getDefaultPowerChartOptions = (): Highcharts.Options => ({
  credits: { enabled: false },
  chart: { height: 400 },
  title: { text: "" },
  series: [],
});
