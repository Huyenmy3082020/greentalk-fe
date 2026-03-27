import React from "react";

import { useControlSettingsContext } from "./o-control-settings-provider";
import { CONTROL_SETTING_STATUS } from "./o-control-settings.constant";
import { getPointControlSettingResult } from "./o-control-settings.helper";

import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  ControlSettingsModeValue,
  ControlSettingsPointResult,
  PointType,
  type ControlSettingsMode,
  type PointControlSettings,
} from "@/types";

interface GetControlSettingsColumnProps {
  t: TFunction;
  mode: ControlSettingsMode;
  isExecuting: boolean;
  settingValues: Record<string, string>;
  onSettingValueChange: (pointId: string, value: string) => void;
}

export function getControlSettingsColumn({
  t,
  mode,
  isExecuting,
  settingValues,
  onSettingValueChange,
}: GetControlSettingsColumnProps): ColumnDef<PointControlSettings>[] {
  const isIndividual = mode === ControlSettingsModeValue.INDIVIDUAL;
  const doOptions = [
    { label: t("table.status.on"), value: "ON" },
    { label: t("table.status.off"), value: "OFF" },
  ];
  return [
    {
      id: "select",
      size: 48,
      minSize: 48,
      header: ({ table }) => {
        const selectableRows = table.getRowModel().rows.filter((row) => row.original.canControl);

        const selectedCount = selectableRows.filter((row) => row.getIsSelected()).length;

        const allSelected = selectableRows.length > 0 && selectedCount === selectableRows.length;
        const someSelected = selectedCount > 0 && selectedCount < selectableRows.length;

        return (
          <ACheckbox
            checked={allSelected || (someSelected && "indeterminate")}
            onCheckedChange={(value) => {
              selectableRows.forEach((row) => row.toggleSelected(!!value));
            }}
            disabled={isExecuting || selectableRows.length === 0}
            aria-label="Select all"
            className="translate-y-0.5 size-5 border-[1.5px]"
          />
        );
      },
      cell: ({ row }) => {
        const canControl = row.original.canControl;
        if (!canControl) return null;
        return (
          <ACheckbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
            disabled={!canControl || isExecuting}
            className="translate-y-0.5 size-5"
          />
        );
      },
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "pointTypeName",
      size: 120,
      minSize: 120,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointType")} />,
      enableColumnFilter: false,
      enableHiding: false,
    },
    {
      id: "pointId",
      size: 80,
      minSize: 80,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointId")} />,
      accessorFn: (row) => row.pointId,
      enableColumnFilter: false,
      enableHiding: false,
    },
    {
      accessorKey: "pointName",
      size: 200,
      minSize: 200,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointName")} />,
      cell: ({ row }) => row.original?.pointName ?? EMPTY_DATA,
      enableColumnFilter: false,
      enableHiding: false,
    },
    {
      id: "currentValue",
      size: 160,
      minSize: 160,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("table.currentValue")} />
      ),
      cell: ({ row }) => {
        const { currentValueName, currentValueId, unitName, pointTypeName, canControl } =
          row.original;

        if (!currentValueName && currentValueId === undefined) return EMPTY_DATA;

        // canControl = false → map status qua i18n
        if (!canControl) {
          const statusKey = CONTROL_SETTING_STATUS[currentValueId] ?? "UNAVAILABLE";
          return <Body2>{t(`table.status.${statusKey}`)}</Body2>;
        }

        // Ao: giá trị số + đơn vị
        if (pointTypeName === PointType.AO && unitName) {
          return `${currentValueName} [${unitName}]`;
        }

        // Ao(Enum), Do: giá trị text → cũng cần i18n qua statusKey
        const statusKey = CONTROL_SETTING_STATUS[currentValueId];
        if (statusKey) {
          return t(`table.status.${statusKey}`);
        }

        return currentValueName;
      },
      enableColumnFilter: false,
      enableHiding: false,
    },
    {
      id: "individualValue",
      size: 300,
      header: () => (
        <span className="text-sm font-medium text-foreground">{t("table.individualValue")}</span>
      ),
      cell: ({ row }) => {
        const {
          pointTypeName,
          pointId,
          aoEnumItems,
          significantL,
          significantR,
          unitName,
          canControl,
          settingValueId,
        } = row.original;

        // ── canControl = false ──────────────────────────────────
        if (!canControl) {
          const statusKey = CONTROL_SETTING_STATUS[settingValueId] ?? "UNAVAILABLE";
          return <Body2 className="text-foreground">{t(`table.status.${statusKey}`)}</Body2>;
        }

        // ── canControl = true → chỉ lấy từ state, mặc định rỗng ─
        const currentVal = settingValues[pointId] ?? "";
        const isDisabled = !isIndividual || isExecuting;

        // ── Ao ─────────────────────────────────────────────────
        if (pointTypeName === PointType.AO) {
          return (
            <AoInputCell
              pointId={pointId}
              significantL={significantL}
              significantR={significantR}
              unitName={unitName}
              isDisabled={isDisabled}
            />
          );
        }

        // ── Ao(Enum) ────────────────────────────────────────────
        if (pointTypeName === PointType.AO_ENUM) {
          const enumOptions = (aoEnumItems ?? []).map((item) => ({
            value: item.selectValue,
            label: item.selectName,
          }));

          return (
            <ASelect
              id={`setting-${pointId}`}
              name={`setting-${pointId}`}
              options={enumOptions}
              value={currentVal}
              onChange={(val) => onSettingValueChange(pointId, val)}
              disabled={isDisabled}
              autoFillValue
            />
          );
        }

        // ── Do ──────────────────────────────────────────────────

        return (
          <ASelect
            id={`setting-${pointId}`}
            name={`setting-${pointId}`}
            options={doOptions}
            value={currentVal}
            onChange={(val) => onSettingValueChange(pointId, val)}
            disabled={isDisabled}
            autoFillValue
          />
        );
      },
      enableSorting: false,
      enableHiding: false,
    },

    // ── Col 7: Individual Result ───────────────────────────────
    {
      accessorKey: "result",
      size: 140,
      minSize: 140,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("table.individualResult")} />
      ),
      cell: ({ row }) => {
        const result = row.original.result;
        if (!result) return EMPTY_DATA;
        const isFailure = result === ControlSettingsPointResult.FAILED;
        return (
          <Body2 className={isFailure ? "text-red-500" : "text-green-500"}>
            {getPointControlSettingResult(t, result)}
          </Body2>
        );
      },
      enableColumnFilter: false,
      enableHiding: false,
    },

    // ── Col 8: Note ────────────────────────────────────────────
    {
      accessorKey: "detail",
      size: 200,
      minSize: 200,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.note")} />,
      cell: ({ row }) => {
        const detail = row.original?.detail;
        if (!detail) return EMPTY_DATA;
        const isFailure = row.original?.result === ControlSettingsPointResult.FAILED;
        return (
          <Body2 className={`${isFailure ? "text-red-500" : "text-green-500"}`}>{detail}</Body2>
        );
      },
      enableColumnFilter: false,
      enableHiding: false,
    },
  ];
}

// Tạo component riêng, đọc trực tiếp từ context
const AoInputCell = ({
  pointId,
  significantL,
  significantR,
  unitName,
  isDisabled,
}: {
  pointId: string;
  significantL: string;
  significantR: string;
  unitName: string;
  isDisabled: boolean;
}) => {
  const { mode, settingValues, handleSettingValueChange, fieldErrors, clearFieldError } =
    useControlSettingsContext();
  const isIndividual = mode === ControlSettingsModeValue.INDIVIDUAL;
  const errorMsg = fieldErrors[pointId];
  const hasError = !!errorMsg && isIndividual;
  const maxLength = parseInt(significantL, 10) + parseInt(significantR, 10) + 2;

  const [cellSettingValue, setCellSettingValue] = React.useState(settingValues[pointId] ?? "");
  console.log("cellSettingValue", cellSettingValue);
  React.useEffect(() => {
    setCellSettingValue(settingValues[pointId] ?? "");
  }, [settingValues, pointId]);

  return (
    <div className="flex flex-col gap-0.5 w-[268px]">
      <div className="flex items-center gap-1">
        <AInput
          id={`${pointId}-ao`}
          name={`${pointId}-ao`}
          className={cn(
            "bg-white",
            hasError ? "border-destructive focus:ring-destructive" : "border-input",
          )}
          value={cellSettingValue}
          onChange={(e) => {
            const val = e.target.value;
            setCellSettingValue(val);
            handleSettingValueChange(pointId, val);
            if (hasError) clearFieldError(pointId);
          }}
          onBlur={() => {
            handleSettingValueChange(pointId, cellSettingValue);
          }}
          disabled={isDisabled}
          maxLength={maxLength}
        />
        {unitName && <Body2>{`[${unitName}]`}</Body2>}
      </div>
      {hasError && <span className="text-xs text-destructive pl-1">{errorMsg}</span>}
    </div>
  );
};
