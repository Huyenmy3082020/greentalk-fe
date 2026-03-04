import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";

import type { SurveillanceInfo } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader, type ATableRowAction } from "@/components/atoms/a-table";
import { ATree } from "@/components/atoms/a-tree";
import { Body2 } from "@/components/atoms/a-typography";
import { ROUTES, serializeUrl, TABLE_CONFIG } from "@/lib/configs";

interface GetOSurveillanceInfoTableColumnProps {
  t: TFunction;
  setRowsAction: (rowsAction: ATableRowAction<SurveillanceInfo>) => void;
  onPrefetchDetail: (pointId: number) => void;
}

export const getOSurveillanceInfoTableColumn = ({
  t,
  setRowsAction,
  onPrefetchDetail,
}: GetOSurveillanceInfoTableColumnProps): ColumnDef<SurveillanceInfo>[] => {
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
      id: "pointId",
      accessorKey: "pointId",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointId")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => (
        <div className="w-[80px]">{cell.getValue<SurveillanceInfo["pointId"]>()}</div>
      ),
      maxSize: 120,
    },
    {
      id: "pointKind",
      accessorKey: "pointKind",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointKind")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => cell.getValue<SurveillanceInfo["pointKind"]>() ?? TABLE_CONFIG.cellEmpty,
      maxSize: 140,
    },
    {
      id: "pointName",
      accessorKey: "pointName",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointName")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell, row }) => {
        const pointName = cell.getValue<SurveillanceInfo["pointName"]>() ?? TABLE_CONFIG.cellEmpty;
        const pointId = row.original.pointId;

        return (
          <div className="flex items-center justify-between gap-2">
            <span className="truncate" title={pointName}>
              {pointName}
            </span>

            {pointId > 0 && (
              <Link
                to={serializeUrl(ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_DETAIL, {
                  pid: String(pointId),
                })}
                onMouseEnter={() => onPrefetchDetail(pointId)}
                onClick={(event) => event.stopPropagation()}
              >
                <SquarePenIcon className="size-5 text-primary" />
              </Link>
            )}
          </div>
        );
      },
      maxSize: 320,
    },
    {
      id: "surveillanceControl",
      accessorKey: "surveillanceControls",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("surveillanceControl")} />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const controls = row.original.surveillanceControls;
        if (controls.length === 0) return TABLE_CONFIG.cellEmpty;

        return (
          <ATree
            items={controls.map((control, controlIndex) => ({
              id: `${row.original.pointId}-${control.periodGroupId}-${controlIndex}`,
              label: <Body2>{control.surveillanceName}</Body2>,
              children: control.controlPoints.map((controlPoint, pointIndex) => ({
                id: `${control.periodGroupId}-${controlPoint.pointId}-${pointIndex}`,
                label: controlPoint.canAccessControlDetail ? (
                  <Link
                    to={serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_CONTROL_DETAIL, {
                      pid: String(controlPoint.pointId),
                    })}
                    className="text-primary hover:underline"
                  >
                    {controlPoint.pointName}
                  </Link>
                ) : (
                  <Body2>{controlPoint.pointName}</Body2>
                ),
              })),
            }))}
          />
        );
      },
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: () => null,
      enableColumnFilter: false,
      enableHiding: false,
      maxSize: 64,
      cell: ({ row }) => {
        const hasSurveillanceControl = row.original.surveillanceControls.length > 0;
        if (!row.original.canDelete || !hasSurveillanceControl) return null;

        return (
          <div className="flex items-center justify-end">
            <AButton
              variant="ghost"
              size="icon-sm"
              onClick={(event) => {
                event.stopPropagation();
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
};
