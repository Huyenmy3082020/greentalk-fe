import { SquarePenIcon } from "lucide-react";
import { Link } from "react-router";

import type { ControlListPoint } from "@/types/point-control.types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { ROUTES } from "@/lib/configs";
import { TABLE_CONFIG } from "@/lib/configs/table";
import { serializeUrl } from "@/lib/search-params";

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
      size: 260,
      minSize: 260,
      meta: {
        label: "control-list:pointName",
        variant: "text",
      },

      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointName")} />,
      cell: ({ row }) => {
        const { pointName, pointId, authorityFlag } = row.original;

        return (
          <div className="flex justify-between items-center">
            <span>{pointName ?? TABLE_CONFIG.cellEmpty}</span>

            {authorityFlag === "1" && (
              <Link
                to={serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_CONTROL_DETAIL, {
                  pid: pointId,
                })}
              >
                <SquarePenIcon className="size-5 text-primary" />
              </Link>
            )}
          </div>
        );
      },
      enableColumnFilter: true,
      enableHiding: false,
    },

    {
      accessorKey: "surveillance",
      size: 180,
      minSize: 180,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("surveillance")} />,
      cell: ({ row }) => row.original.surveillance ?? TABLE_CONFIG.cellEmpty,
      enableColumnFilter: false,
      enableHiding: false,
    },

    {
      accessorKey: "controlValue",
      size: 180,
      minSize: 180,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("controlValue")} />,
      cell: ({ row }) => row.original.controlValue ?? TABLE_CONFIG.cellEmpty,
      enableColumnFilter: false,
      enableHiding: false,
    },
  ];
}
