import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";

import { PointInfoSignalLabel, type SurveillanceInfoListParams } from "@/types";

export const initSearchParams: SurveillanceInfoListParams = {
  keyword: "",
  group: "",
  typeList: [],
};

export const surveillancePointTypeOptions: AMultiSelectOption[] = Object.entries(
  PointInfoSignalLabel,
)
  .map(([value, label]) => ({
    value,
    label,
  }))
  .sort((a, b) => Number(a.value) - Number(b.value));
