import { IndividualValueCell } from "./o-control-settings-individual-cell";
import { CONTROL_SETTING_STATUS } from "./o-control-settings.constant";
import { getPointControlSettingResult } from "./o-control-settings.helper";

import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ACheckbox } from "@/components/atoms/a-checkbox";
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
            disabled={isExecuting}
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
    },
    {
      id: "individualValue",
      size: 300,
      header: () => (
        <span className="text-sm font-medium text-foreground">{t("table.individualValue")}</span>
      ),
      cell: ({ row }) => <IndividualValueCell row={row} />,
      enableSorting: false,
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
