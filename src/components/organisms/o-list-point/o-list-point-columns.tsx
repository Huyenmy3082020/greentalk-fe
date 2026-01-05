import type { Point } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { TABLE_CONFIG } from "@/lib/configs/table";

interface GetOListTablePointColumnProps {
  t: TFunction;
}
export function getOListTablePointColumn({ t }: GetOListTablePointColumnProps): ColumnDef<Point>[] {
  return [
    {
      id: "pointName",
      accessorKey: "pointName",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointName")} />,
      meta: {
        label: t("pointName"),
        variant: "text",
      },
      enableColumnFilter: true,
      enableHiding: false,
    },
    {
      accessorKey: "type",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("type")} />,
      enableColumnFilter: true,
      enableHiding: false,
    },
    {
      accessorKey: "operationStatus",
      header: ({ column }) => (
        <ATableColumnHeader
          column={column}
          label={t("operationStatus")}
          subLabel={t("subOperationStatus")}
        />
      ),
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ row }) => {
        const value = row.original.operationStatus;
        const isError = value === "通信異常" || value === "異常";
        return (
          <span className={isError ? "text-red-500 font-medium" : undefined}>
            {value ?? TABLE_CONFIG.cellEmpty}
          </span>
        );
      },
    },
    {
      accessorKey: "weighing",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("weighing")} subLabel={t("subWeighing")} />
      ),
      enableColumnFilter: true,
      enableHiding: false,
      cell: () => {
        return TABLE_CONFIG.cellEmpty;
      },
    },
    {
      accessorKey: "measuredValueWithUnit",
      header: ({ column }) => (
        <ATableColumnHeader
          column={column}
          label={t("measuredValue")}
          subLabel={t("subMeasuredValue")}
        />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => row.original.measuredValueWithUnit ?? TABLE_CONFIG.cellEmpty,
    },
    {
      accessorKey: "controlLock",
      header: ({ column }) => (
        <ATableColumnHeader
          column={column}
          label={t("controlLock")}
          subLabel={t("subControlLock")}
        />
      ),
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ row }) => {
        const value = row.original.controlLock;
        if (value === null || value === undefined) return TABLE_CONFIG.cellEmpty;
        return value ? t("locked") : t("unlocked");
      },
    },
    {
      accessorKey: "deviceRecognition",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("deviceRecognition")} />,
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => row.original.deviceRecognition ?? TABLE_CONFIG.cellEmpty,
    },
    {
      accessorKey: "alarm",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("alarm")} />,
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => row.original.alarm ?? TABLE_CONFIG.cellEmpty,
    },
    {
      accessorKey: "lastUpdatedAt",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("lastUpdatedAt")} />,
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const iso = row.original.lastUpdatedAt;
        if (!iso) return TABLE_CONFIG.cellEmpty;
        const date = new Date(iso);
        return Number.isNaN(date.getTime()) ? iso : date.toLocaleString();
      },
    },
  ];
}
