import { SquarePenIcon } from "lucide-react";
import { generatePath, Link } from "react-router";

import type { Point } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { ROUTES } from "@/lib/configs";
import { TABLE_CONFIG } from "@/lib/configs/table";

interface GetOListTableColumnProps {
  t: TFunction;
}
export function getOListTableColumn({ t }: GetOListTableColumnProps): ColumnDef<Point>[] {
  return [
    {
      id: "pointName",
      accessorKey: "pointName",
      minSize: 270,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointName")} />,
      cell: ({ cell }) => {
        const pointName = cell.getValue<Point["pointName"]>();
        const pointId = cell.getValue<Point["id"]>() as string;
        return (
          <div className="flex justify-between">
            <span>{pointName}</span>
            <Link
              to={generatePath(ROUTES.DASHBOARD.LIST.DETAIL, {
                pointId: pointId,
              })}
            >
              <SquarePenIcon className="size-5 text-primary" />
            </Link>
          </div>
        );
      },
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
      minSize: 124,
    },
    {
      id: "operationStatus",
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
      minSize: 148,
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
      id: "weighing",
      minSize: 180,
      accessorKey: "weighing",
      enableColumnFilter: true,
      enableHiding: false,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("weighing")} subLabel={t("subWeighing")} />
      ),
      cell: () => {
        return TABLE_CONFIG.cellEmpty;
      },
    },
    {
      accessorKey: "measuredValueWithUnit",
      minSize: 180,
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
      minSize: 180,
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
      minSize: 220,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("deviceRecognition")} />,
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => row.original.deviceRecognition ?? TABLE_CONFIG.cellEmpty,
    },
    {
      accessorKey: "alarm",
      minSize: 140,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("alarm")} />,
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => row.original.alarm ?? TABLE_CONFIG.cellEmpty,
    },
    {
      accessorKey: "lastUpdatedAt",
      minSize: 220,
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
