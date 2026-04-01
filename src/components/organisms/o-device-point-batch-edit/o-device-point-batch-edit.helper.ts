import type { ASelectOption } from "@/components/atoms/a-select";
import type { TFunction } from "i18next";

import {
  DevicePointPattern,
  DevicePointStatus,
  type DevicePointBatch,
  type DevicePointBatchRow,
} from "@/types";

export const defaultRowState = (point: DevicePointBatch): DevicePointBatchRow => ({
  pointName: point.pointName ?? "",
  pointStatus: point.pointStatus ?? DevicePointStatus.NORMAL,
  integral: point.integral ?? "",
  fractional: point.fractional ?? "",
  makeChecked: false,
  updateChecked: false,
  deleteChecked: false,
});

export function getRowActivity(
  point: DevicePointBatch,
  state: DevicePointBatchRow,
): { isNew: boolean; isEditable: boolean; isDeleted: boolean } {
  const isNew = point.pointId === null;
  if (isNew) {
    return { isNew: true, isEditable: state.makeChecked, isDeleted: false };
  }
  return {
    isNew: false,
    isEditable: state.updateChecked && !state.deleteChecked,
    isDeleted: state.deleteChecked,
  };
}

export const getDevicePointPatternOptions = (t: TFunction): ASelectOption[] => {
  return [
    {
      value: DevicePointPattern.DEVICE_DATA_NAME,
      label: t("patterns.deviceDataName"),
    },
    {
      value: DevicePointPattern.SERIAL_NUMBER,
      label: t("patterns.sequentialNumber"),
    },
    {
      value: DevicePointPattern.NO_INITIAL,
      label: t("patterns.noInitialInput"),
    },
  ];
};
