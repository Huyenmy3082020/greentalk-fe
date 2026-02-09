import { AlarmStatus, type Alarm, type AlarmInfo, type AlarmStatusType } from "@/types";

/**
 *
 */
export const getAlarmInformation = ({
  data,
  status,
}: {
  data: Alarm;
  status: AlarmStatusType;
}): AlarmInfo | undefined => {
  if (status === AlarmStatus.EVENT) {
    if (data.alertTypeId === 100) {
      return {
        title: "event.upperLimit",
        backgroundFrom: "var(--color-red-400)",
        backgroundTo: "var(--color-alarm-4)",
      };
    } else if (data.alertTypeId === 101) {
      return {
        title: "event.lowerLimit",
        backgroundFrom: "var(--color-red-400)",
        backgroundTo: "var(--color-alarm-4)",
      };
    } else if (data.alertLevel === 100) {
      return {
        title: "event.warning1",
        backgroundFrom: "var(--color-yellow-200)",
        backgroundTo: "var(--color-alarm-1)",
      };
    } else if (data.alertLevel === 200) {
      return {
        title: "event.warning2",
        backgroundFrom: "var(--color-amber-400)",
        backgroundTo: "var(--color-alarm-2)",
      };
    } else if (data.alertLevel === 300) {
      return {
        title: "event.warning3",
        backgroundFrom: "var(--color-orange-400)",
        backgroundTo: "var(--color-alarm-3)",
      };
    } else if (data.alertLevel === 400) {
      return {
        title: "event.warning4",
        backgroundFrom: "var(--color-red-400)",
        backgroundTo: "var(--color-alarm-4)",
      };
    }
  } else if (status === AlarmStatus.RESTORE) {
    if (data.alertTypeId === 100) {
      return {
        title: "restore.upperLimit",
        backgroundFrom: "var(--color-green-400)",
        backgroundTo: "var(--color-green-500)",
      };
    } else if (data.alertTypeId === 101) {
      return {
        title: "restore.lowerLimit",
        backgroundFrom: "var(--color-green-400)",
        backgroundTo: "var(--color-green-500)",
      };
    } else if (data.alertLevel === 100) {
      return {
        title: "restore.warning1",
        backgroundFrom: "var(--color-green-400)",
        backgroundTo: "var(--color-green-500)",
      };
    } else if (data.alertLevel === 200) {
      return {
        title: "restore.warning2",
        backgroundFrom: "var(--color-green-400)",
        backgroundTo: "var(--color-green-500)",
      };
    } else if (data.alertLevel === 300) {
      return {
        title: "restore.warning3",
        backgroundFrom: "var(--color-green-400)",
        backgroundTo: "var(--color-green-500)",
      };
    } else if (data.alertLevel === 400) {
      return {
        title: "restore.warning4",
        backgroundFrom: "var(--color-green-400)",
        backgroundTo: "var(--color-green-500)",
      };
    }
  } else {
    return undefined;
  }
};
