import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";

import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader, type ATableRowAction } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { ROUTES } from "@/lib/configs";
import { TABLE_CONFIG } from "@/lib/configs/table";
import { serializeUrl } from "@/lib/search-params";
import { type PointInfo } from "@/types";

interface Props {
  t: TFunction;
  onPrefetchDetail: (pointId: string) => void;
  setRowsAction: (rowsAction: ATableRowAction<PointInfo>) => void;
}

export function getOPointInfoTableColumn({
  t,
  onPrefetchDetail,
  setRowsAction,
}: Props): ColumnDef<PointInfo>[] {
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
          className="translate-y-0.5 size-5 border-[1.5px] "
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
      id: "pointId",
      accessorKey: "pointId",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointId")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => <div className="w-[80px]">{cell.getValue<PointInfo["pointId"]>()}</div>,
      maxSize: 120,
    },
    {
      id: "pointName",
      accessorKey: "pointName",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointName")} />,
      cell: ({ cell, row }) => {
        const pointName = cell.getValue<PointInfo["pointName"]>();
        const pointId = row.original.pointId;
        return (
          <div className="flex justify-between">
            <span className="truncate" title={pointName}>
              {pointName}
            </span>
            {pointId && (
              <Link
                to={serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_INFO_EDIT, {
                  pid: String(pointId),
                })}
                onMouseEnter={() => onPrefetchDetail(String(pointId))}
              >
                <SquarePenIcon className="size-5 text-primary" />
              </Link>
            )}
          </div>
        );
      },
      enableColumnFilter: true,
      enableHiding: false,
      maxSize: 350,
    },
    {
      id: "pointType",
      accessorKey: "pointType",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("type")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => cell.getValue<PointInfo["pointTypeName"]>() ?? TABLE_CONFIG.cellEmpty,
      maxSize: 160,
    },
    {
      id: "unitName",
      accessorKey: "unitName",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("unit")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => cell.getValue<PointInfo["unitName"]>() ?? TABLE_CONFIG.cellEmpty,
      maxSize: 120,
    },
    {
      id: "deviceTypeName",
      accessorKey: "deviceTypeName",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("device")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ row }) => {
        const deviceTypeName = row.original.deviceTypeName ?? TABLE_CONFIG.cellEmpty;
        const parts = deviceTypeName?.split(/<br\s*\/?>/i);
        return (
          <div className="flex flex-col">
            {parts.map((part, index) => (
              <Body2 key={index}>{part}</Body2>
            ))}
          </div>
        );
      },
    },
    {
      id: "calcPriority",
      accessorKey: "calcPriority",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("demand")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => cell.getValue<PointInfo["calcPriority"]>() ?? TABLE_CONFIG.cellEmpty,
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: () => null,
      enableColumnFilter: false,
      enableHiding: false,
      maxSize: 64,
      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-end">
            <AButton
              variant="ghost"
              size="icon-sm"
              onClick={(e) => {
                e.stopPropagation();
                setRowsAction({ rows: [row], variant: "delete" });
              }}
            >
              <Trash2Icon className="size-5 text-red-500" />
            </AButton>
          </div>
        );
      },
    },
  ];
}
