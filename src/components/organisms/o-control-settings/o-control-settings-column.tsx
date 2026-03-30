import { OControlSettingCellInvidual } from "./o-control-settings-cell-individual";
import { SelectHeaderCell, SelectRowCell } from "./o-control-settings-cell-select";
import { CONTROL_SETTING_STATUS } from "./o-control-settings.constant";
import { getPointControlSettingResult } from "./o-control-settings.helper";

import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";
import { ControlSettingsPointResult, PointType, type PointControlSettings } from "@/types";

interface GetControlSettingsColumnProps {
  t: TFunction;
  isExecuting: boolean;
}

export function getControlSettingsColumn({
  t,
  isExecuting,
}: GetControlSettingsColumnProps): ColumnDef<PointControlSettings>[] {
  return [
    {
      id: "select",
      size: 48,
      minSize: 48,
      header: ({ table }) => (
        <SelectHeaderCell
          rows={table.getRowModel().rows.map((r) => r.original)}
          isExecuting={isExecuting}
        />
      ),
      cell: ({ row }) => {
        if (!row.original.canControl) return null;
        return <SelectRowCell row={row.original} isExecuting={isExecuting} />;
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
      accessorFn: (row) => row.currentValueName ?? "",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("table.currentValue")} />
      ),
      cell: ({ row }) => {
        const { currentValueName, currentValueId, unitName, pointTypeName, canControl } =
          row.original;

        if (!currentValueName && currentValueId === undefined) return EMPTY_DATA;

        if (!canControl) {
          const statusKey = CONTROL_SETTING_STATUS[currentValueId] ?? "unavailable";
          return <Body2>{t(`table.status.${statusKey}`)}</Body2>;
        }

        if (currentValueId !== 0) {
          const statusKey = CONTROL_SETTING_STATUS[currentValueId] ?? "unavailable";
          return <Body2>{t(`table.status.${statusKey}`)}</Body2>;
        }

        if (!currentValueName) {
          return <Body2>{t("table.status.normal")}</Body2>;
        }

        if (pointTypeName === PointType.AO && unitName) {
          return `${currentValueName} [${unitName}]`;
        }

        return currentValueName;
      },
      enableColumnFilter: false,
      enableHiding: false,
      enableSorting: true,
    },
    {
      id: "individualValue",
      size: 300,
      accessorFn: (row) => row.settingValueName ?? "",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("table.individualValue")} />
      ),
      cell: ({ row }) => <OControlSettingCellInvidual row={row} />,
      enableColumnFilter: false,
      enableHiding: false,
    },
    {
      id: "unitName",
      accessorFn: (row) => row?.unitName,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.unitName")} />,
      cell: ({ row }) => {
        const unitName = row.original?.unitName;
        if (!unitName) return EMPTY_DATA;
        return <Body2>{`[${row.original.unitName}]`}</Body2>;
      },
      enableColumnFilter: false,
      enableHiding: false,
    },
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
    {
      accessorKey: "detail",
      size: 200,
      minSize: 450,
      maxSize: 450,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.note")} />,
      cell: ({ row }) => {
        const detail = row.original?.detail;
        if (!detail) return EMPTY_DATA;
        const isFailure = row.original?.result === ControlSettingsPointResult.FAILED;
        const lines = detail.split(/(?<=[。．.!\n])\s*/g).filter(Boolean);
        return (
          <div
            className={`text-xs flex flex-col gap-0.5 ${isFailure ? "text-red-500" : "text-green-500"}`}
          >
            {lines.map((line, index) => (
              <Body2 key={index}>{line}</Body2>
            ))}
          </div>
        );
      },
      enableColumnFilter: false,
      enableHiding: false,
    },
  ];
}
