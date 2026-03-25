import { SquarePenIcon } from "lucide-react";
import { Link } from "react-router";

import type { ControlListPoint } from "@/types/point-control.types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { ROUTES, serializeUrl, TABLE_CONFIG } from "@/lib/configs";

interface GetOPointControlListColumnProps {
  t: TFunction;
}

export function getOPointControlListColumn({
  t,
}: GetOPointControlListColumnProps): ColumnDef<ControlListPoint>[] {
  return [
    {
      accessorKey: "pointId",
      size: 120,
      minSize: 120,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointId")} />,
      sortingFn: (rowA, rowB, columnId) => {
        const valA = Number(rowA.getValue(columnId)) || 0;
        const valB = Number(rowB.getValue(columnId)) || 0;
        return valA - valB;
      },
      enableColumnFilter: false,
      enableHiding: false,
    },

    {
      accessorKey: "pointType",
      size: 140,
      minSize: 140,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointType")} />,
      enableColumnFilter: false,
      enableHiding: false,
    },

    {
      accessorKey: "pointName",
      size: 200,
      minSize: 200,

      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointName")} />,
      cell: ({ row }) => {
        return (
          <div className="flex justify-between items-center gap-4">
            <span>{row.original.pointName ?? TABLE_CONFIG.cellEmpty}</span>
            <Link
              to={serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_CONTROL_DETAIL, {
                pid: row.original.pointId,
              })}
            >
              <SquarePenIcon className="size-5 text-primary" />
            </Link>
          </div>
        );
      },
      enableColumnFilter: true,
      enableHiding: false,
    },

    {
      accessorKey: "surveillance",
      size: 130,
      minSize: 130,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("surveillance")} />,
      // cell: ({ row }) => row.original.surveillance ?? TABLE_CONFIG.cellEmpty,
      cell: ({ row }) => {
        const { pointId, authorityFlag } = row.original;

        return (
          <div className="flex justify-between items-center gap-4">
            <span>{row.original.surveillance ?? TABLE_CONFIG.cellEmpty}</span>

            {authorityFlag === "1" && (
              <Link
                to={serializeUrl(ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_DETAIL, {
                  pid: pointId,
                })}
              >
                <SquarePenIcon className="size-5 text-primary" />
              </Link>
            )}
          </div>
        );
      },
      enableColumnFilter: false,
      enableHiding: false,
    },

    {
      accessorKey: "controlValue",
      size: 130,
      minSize: 130,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("controlValue")} />,
      cell: ({ row }) => row.original.controlValue ?? TABLE_CONFIG.cellEmpty,
      enableColumnFilter: false,
      enableHiding: false,
    },
  ];
}
