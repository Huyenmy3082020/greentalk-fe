import { TABLE_CONFIG } from "@/lib/configs";
import { formatDateTime } from "@/lib/helpers";

const EMPTY_VALUE = TABLE_CONFIG.cellEmpty;

export const toDisplayValue = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined) return EMPTY_VALUE;

  const displayValue = String(value).trim();
  return displayValue.length > 0 ? displayValue : EMPTY_VALUE;
};

export const toDisplayList = (
  values: Array<string | number | null | undefined> | null | undefined,
): string[] => {
  const displayValues = (values ?? []).map((value) => toDisplayValue(value));
  const filteredValues = displayValues.filter((value) => value !== EMPTY_VALUE);

  return filteredValues.length > 0 ? filteredValues : [EMPTY_VALUE];
};

export const toDisplayDateTime = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined || String(value).trim() === "") return EMPTY_VALUE;

  const formatted = formatDateTime(value, "DISPLAY_WITH_TIME");
  return formatted || EMPTY_VALUE;
};
