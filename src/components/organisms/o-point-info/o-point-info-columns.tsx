import { SquarePenIcon } from "lucide-react";
import { Link } from "react-router";

import type { PointInfo } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { ROUTES } from "@/lib/configs";
import { TABLE_CONFIG } from "@/lib/configs/table";
import { serializeUrl } from "@/lib/search-params";

interface Props {
  t: TFunction;
}

export function getOPointInfoTableColumn({ t }: Props): ColumnDef<PointInfo>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <ACheckbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-0.5 size-5 border-[1.5px]"
        />
      ),
      cell: ({ row }) => (
        <ACheckbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-0.5 size-5"
        />
      ),
      enableSorting: false,
      enableHiding: false,
      maxSize: 56,
    },
    {
      id: "id",
      accessorKey: "id",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointId")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => <div className="w-[80px]">{cell.getValue<PointInfo["id"]>()}</div>,
      maxSize: 120,
    },
    {
      id: "name",
      accessorKey: "name",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointName")} />,
      cell: ({ cell, row }) => {
        const pointName = cell.getValue<PointInfo["name"]>();
        const pointId = row.original.id;
        return (
          <div className="flex justify-between">
            <span className="truncate" title={pointName}>
              {pointName}
            </span>
            <Link
              to={serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_INFO_EDIT, {
                pid: String(pointId),
              })}
            >
              <SquarePenIcon className="size-5 text-primary" />
            </Link>
          </div>
        );
      },
      meta: {
        label: "point-info:pointName",
        variant: "text",
      },
      enableColumnFilter: true,
      enableHiding: false,
      maxSize: 350,
    },
    {
      id: "type",
      accessorKey: "type",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("type")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => cell.getValue<PointInfo["type"]>() ?? TABLE_CONFIG.cellEmpty,
      maxSize: 160,
    },
    {
      id: "unit",
      accessorKey: "unit",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("unit")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => cell.getValue<PointInfo["unit"]>() ?? TABLE_CONFIG.cellEmpty,
      maxSize: 120,
    },
    {
      id: "device",
      accessorKey: "device",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("device")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => cell.getValue<PointInfo["device"]>() ?? TABLE_CONFIG.cellEmpty,
    },
    {
      id: "demand",
      accessorKey: "demand",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("demand")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => cell.getValue<PointInfo["demand"]>() ?? TABLE_CONFIG.cellEmpty,
    },
    // {
    //   id: "actions",
    //   accessorKey: "actions",
    //   header: () => null,
    //   enableColumnFilter: false,
    //   enableHiding: false,
    //   maxSize: 64,
    //   cell: () => {
    //     return (
    //       <AButton variant="ghost" size="icon-sm">
    //         <Trash2Icon className="size-5 text-red-500" />
    //       </AButton>
    //     );
    //   },
    // },
  ];
}
