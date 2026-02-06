import type { AlarmFilterQuery } from "@/types";

import { DATE_FORMATS } from "@/lib/configs";
import { formatDateTime } from "@/lib/format";

// Calculate default time range once at module load
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const currentTime = Date.now();
const sevenDaysAgo = currentTime - SEVEN_DAYS_MS;

/**
 * Default values for alarm filter
 * Used in both page initial state and filter reset
 */
export const DEFAULT_ALARM_FILTER: AlarmFilterQuery = {
  groupId: null,
  levels: [],
  toAlertOutbreakTime: formatDateTime(currentTime, DATE_FORMATS.DISPLAY_WITH_TIME),
  fromAlertOutbreakTime: formatDateTime(sevenDaysAgo, DATE_FORMATS.DISPLAY_WITH_TIME),
  confirm: null,
  groupName: "",
  confirmName: "",
};
