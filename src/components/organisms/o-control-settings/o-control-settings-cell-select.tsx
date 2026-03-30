import { useFormContext } from "react-hook-form";

import type { ControlSettingsFormValues } from "./o-control-settings-schema";
import type { PointControlSettings } from "@/types";

import { ACheckbox } from "@/components/atoms/a-checkbox";

// ── Header checkbox ────────────────────────────────────────
export const SelectHeaderCell = ({
  rows,
  isExecuting,
}: {
  rows: PointControlSettings[];
  isExecuting: boolean;
}) => {
  const { watch, setValue } = useFormContext<ControlSettingsFormValues>();
  const selectedPoints = watch("selectedPoints") ?? [];

  const selectableRows = rows.filter((r) => r.canControl);
  const selectedCount = selectableRows.filter((r) =>
    selectedPoints.some((p) => p.pointId === r.pointId),
  ).length;

  const allSelected = selectableRows.length > 0 && selectedCount === selectableRows.length;
  const someSelected = selectedCount > 0 && selectedCount < selectableRows.length;

  const handleChange = (value: boolean) => {
    if (value) {
      // Thêm tất cả selectable rows chưa có trong selectedPoints
      const newPoints = [
        ...selectedPoints.filter((p) => !selectableRows.some((r) => r.pointId === p.pointId)),
        ...selectableRows,
      ];
      setValue("selectedPoints", newPoints, { shouldValidate: false });
    } else {
      // Bỏ tất cả selectable rows
      setValue(
        "selectedPoints",
        selectedPoints.filter((p) => !selectableRows.some((r) => r.pointId === p.pointId)),
        { shouldValidate: false },
      );
    }
  };

  return (
    <ACheckbox
      checked={allSelected || (someSelected && "indeterminate")}
      onCheckedChange={handleChange}
      disabled={isExecuting}
      aria-label="Select all"
      className="translate-y-0.5 size-5 border-[1.5px]"
    />
  );
};

// ── Row checkbox ───────────────────────────────────────────
export const SelectRowCell = ({
  row,
  isExecuting,
}: {
  row: PointControlSettings;
  isExecuting: boolean;
}) => {
  const { watch, setValue } = useFormContext<ControlSettingsFormValues>();
  const selectedPoints = watch("selectedPoints") ?? [];

  const isSelected = selectedPoints.some((p) => p.pointId === row.pointId);

  const handleChange = (value: boolean) => {
    if (value) {
      setValue("selectedPoints", [...selectedPoints, row], { shouldValidate: false });
    } else {
      setValue(
        "selectedPoints",
        selectedPoints.filter((p) => p.pointId !== row.pointId),
        { shouldValidate: false },
      );
    }
  };

  return (
    <ACheckbox
      checked={isSelected}
      onCheckedChange={handleChange}
      aria-label="Select row"
      disabled={isExecuting}
      className="translate-y-0.5 size-5"
    />
  );
};
