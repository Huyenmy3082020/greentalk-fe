import type { ODPowerData, ODPowerDataPoint, ODProcessedPowerData } from "@/types";

/**
 * Split date string into components
 */
export const splitDate = (dateStr: string) => {
  // "2026-01-28 10:00" → {year: 2026, month: 1, day: 28, hour: 10, minute: 0}
  const year = parseInt(dateStr?.substring(0, 4), 10);
  const month = parseInt(dateStr?.substring(5, 7), 10);
  const day = parseInt(dateStr?.substring(8, 10), 10);
  const hour = parseInt(dateStr?.substring(11, 13), 10);
  const minute = parseInt(dateStr?.substring(14, 16), 10);

  return { year, month, day, hour, minute };
};

/**
 * Increase hours
 */
export const addHours = (date: Date, hours: number): Date => {
  const result = new Date(date);
  result.setHours(result.getHours() + hours);
  return result;
};

/**
 * Increase day
 */
export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

/**
 * Calculate the number of days between 2 timestamps
 */
export const getDaysDifference = (dateStr: string, now: Date): number => {
  const { year, month, day } = splitDate(dateStr);
  const targetDate = new Date(year, month - 1, day);
  const diff = targetDate.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

/**
 * Detect lost data
 */
export const detectLostData = (currentTime: Date, previousTime: Date | null): Date[] => {
  if (!previousTime) return [];

  const lostTimestamps: Date[] = [];
  let checkTime = addHours(previousTime, 1);

  while (checkTime.getTime() < currentTime.getTime()) {
    lostTimestamps.push(new Date(checkTime));
    checkTime = addHours(checkTime, 1);
  }

  return lostTimestamps;
};

/**
 * Create empty data points
 */
export const createEmptyDataPoints = (startDate: Date, endDate: Date): ODPowerDataPoint[] => {
  const dataPoints: ODPowerDataPoint[] = [];
  let current = new Date(startDate);

  while (current.getTime() <= endDate.getTime()) {
    dataPoints.push({
      timestamp: current.getTime(),
      value: 0,
    });
    current = addHours(current, 1);
  }

  return dataPoints;
};

/**
 * XỬ LÝ CHÍNH - Process Electric Data
 */
export const processPowerData = (
  data: ODPowerData,
  timingHourly: number = 30,
): ODProcessedPowerData => {
  // Validate
  if (
    !data.arrayPulseDataHourly ||
    !data.arrayPulseDataHourlyDataDate ||
    !data.compensationData ||
    data.arrayPulseDataHourly.length !== data.arrayPulseDataHourlyDataDate.length ||
    data.arrayPulseDataHourly.length !== data.compensationData.length
  ) {
    return { dataPoints: [], lostTimestamps: [] };
  }

  const now = new Date();
  const dataPoints: ODPowerDataPoint[] = [];
  const lostTimestamps: number[] = [];
  let previousTime: Date | null = null;

  // STEP 1: GET THE FIRST DATE
  const firstDateStr = data.arrayPulseDataHourlyDataDate[0];

  // STEP 2: CREATE EMPTY DATA PREVIOUS SECTION
  const {
    year: firstYear,
    month: firstMonth,
    day: firstDay,
    hour: firstHour,
  } = splitDate(firstDateStr);
  const firstDataTime = new Date(firstYear, firstMonth - 1, firstDay, firstHour, 0, 0);

  // Calculate oldest date (10 days ago or from firstDate)
  let daysBack = getDaysDifference(firstDateStr, now);
  if (daysBack > -10) {
    daysBack = -10;
  }

  const oldestDate = addDays(now, daysBack);
  oldestDate.setHours(now.getMinutes() > 0 ? now.getHours() : now.getHours() - 1, 0, 0, 0);

  // Create empty data from oldestDate to firstDataTime
  const emptyBefore = createEmptyDataPoints(
    oldestDate,
    new Date(firstDataTime.getTime() - 3600000),
  );
  dataPoints.push(...emptyBefore);

  // STEP 3: PROCESS ACTUAL DATA
  data.arrayPulseDataHourlyDataDate.forEach((dateStr, index) => {
    const { year, month, day, hour, minute } = splitDate(dateStr);
    const currentTime = new Date(year, month - 1, day, hour, minute, 0);
    const value = data.compensationData[index];

    // Detect lost data
    if (previousTime) {
      const lost = detectLostData(currentTime, previousTime);
      lost.forEach((lostTime) => {
        const lostTimestamp = lostTime.getTime();
        lostTimestamps.push(lostTimestamp);
        dataPoints.push({
          timestamp: lostTimestamp,
          value: 0,
        });
      });
    }

    // Add real data points
    dataPoints.push({
      timestamp: currentTime.getTime(),
      value,
    });

    previousTime = currentTime;
  });

  // STEP 4: FILL IN UP TO CURRENT TIME
  const currentHour = now.getMinutes() > timingHourly ? now.getHours() : now.getHours() - 1;
  const targetTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), currentHour, 0, 0);

  if (previousTime && (previousTime as Date).getTime() < targetTime.getTime()) {
    // Check lost data from previousTime to targetTime
    const lostToNow = detectLostData(targetTime, previousTime);
    lostToNow.forEach((lostTime) => {
      lostTimestamps.push(lostTime.getTime());
    });

    // Fill in empty data
    const emptyAfter = createEmptyDataPoints(addHours(previousTime, 1), targetTime);
    dataPoints.push(...emptyAfter);
  }

  return {
    dataPoints,
    lostTimestamps,
  };
};

export const getDefaultPowerChartOptions = (): Highcharts.Options => ({
  credits: { enabled: false },
  chart: { height: 400 },
  title: { text: "データなし" },
  series: [],
});
