import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";

import type { SurveillanceInfo } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ATableColumnHeader, type ATableRowAction } from "@/components/atoms/a-table";
import { ATree } from "@/components/atoms/a-tree";
import { Body2 } from "@/components/atoms/a-typography";
import { ROUTES, serializeUrl, TABLE_CONFIG } from "@/lib/configs";
import { notification } from "@/lib/notification";

interface GetOSurveillanceInfoTableColumnProps {
  t: TFunction;
  setRowAction: (rowsAction: ATableRowAction<SurveillanceInfo>) => void;
}

export const getOSurveillanceInfoTableColumn = ({
  t,
  setRowAction,
}: GetOSurveillanceInfoTableColumnProps): ColumnDef<SurveillanceInfo>[] => {
  return [
    {
      id: "id",
      accessorKey: "id",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointId")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => <div className="w-20">{cell.getValue<SurveillanceInfo["id"]>()}</div>,
      maxSize: 120,
    },
    {
      id: "pointTypeName",
      accessorKey: "pointTypeName",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointKind")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) =>
        cell.getValue<SurveillanceInfo["pointTypeName"]>() ?? TABLE_CONFIG.cellEmpty,
      maxSize: 180,
    },
    {
      id: "name",
      accessorKey: "name",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointName")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell, row }) => {
        const pointName = cell.getValue<SurveillanceInfo["name"]>() ?? TABLE_CONFIG.cellEmpty;
        const surveillanceId = row.original.id;

        return (
          <div className="flex items-center justify-between gap-2">
            <span className="truncate" title={pointName}>
              {pointName}
            </span>

            {!!surveillanceId && (
              <Link
                to={serializeUrl(ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_DETAIL, {
                  pid: String(surveillanceId),
                })}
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
      id: "surveillanceControlInfoList",
      accessorKey: "surveillanceControlInfoList",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("surveillanceControl")} />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const controls = row?.original?.surveillanceControlInfoList ?? [];
        if (controls.length === 0) return TABLE_CONFIG.cellEmpty;

        return (
          <ATree
            items={controls?.map((control, controlIndex) => {
              const surveillPointList = control?.surveillPointList ?? [];

              return {
                id: `${row.original.id}-${control.periodGroupId}-${controlIndex}`,
                label: <Body2>{control.name}</Body2>,

                children: surveillPointList.map((point, pointIndex) => ({
                  id: `${control.periodGroupId}-${point.pointId}-${pointIndex}`,

                  label:
                    point.authFlag === 0 ? (
                      <Body2 className="text-muted-foreground">{point.name}</Body2>
                    ) : (
                      <Link
                        className="text-blue-700 underline"
                        to={serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_CONTROL_DETAIL, {
                          pid: String(point.pointId),
                        })}
                      >
                        <Body2>{point.name}</Body2>
                      </Link>
                    ),
                })),
              };
            })}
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
        const surveillance = row.original;
        return (
          <div className="flex items-center justify-end">
            <AButton
              variant="ghost"
              size="icon-sm"
              onClick={(event) => {
                event.stopPropagation();
                if (!surveillance?.id) {
                  notification.error(t("messages.deleteNotSelected"));
                  return;
                }
                if (!surveillance.surveillanceControlInfoList) {
                  notification.error(t("messages.noSetUp"));
                  return;
                }
                if (surveillance.delete !== 0) {
                  notification.error(
                    t("messages.deleteNotPointName", {
                      delPointName: surveillance.delPointName,
                    }),
                  );
                  return;
                }
                setRowAction({ row, variant: "delete" });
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
