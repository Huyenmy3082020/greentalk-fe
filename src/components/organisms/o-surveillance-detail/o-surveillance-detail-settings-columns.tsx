import { Trash2Icon } from "lucide-react";
import { Link } from "react-router";

import type { SurveillanceDetailSettings, SurveillanceDetail } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ATableColumnHeader, type ATableRowAction } from "@/components/atoms/a-table";
import { ATree } from "@/components/atoms/a-tree";
import { Body2, Caption } from "@/components/atoms/a-typography";
import { ROUTES, serializeUrl } from "@/lib/configs";

interface Props {
  t: TFunction;
  detail?: SurveillanceDetail;
  selectRow: SurveillanceDetailSettings | null;
  onSelectRow: (selectRow: SurveillanceDetailSettings | null) => void;
  setRowAction: (rowsAction: ATableRowAction<SurveillanceDetailSettings>) => void;
}

export const getOSurveillanceDetailSettingsColumns = ({
  t,
  detail,
  selectRow,
  onSelectRow,
  setRowAction,
}: Props): ColumnDef<SurveillanceDetailSettings>[] => {
  const columns: ColumnDef<SurveillanceDetailSettings>[] = [
    {
      id: "select",
      header: () => null,
      cell: ({ row }) => {
        const periodGroupId = row.original.periodGroupId;
        const checked = selectRow?.periodGroupId === periodGroupId;

        return (
          <input
            type="radio"
            checked={checked}
            onChange={() => onSelectRow(row.original)}
            aria-label={t("detail.surveillanceTable.select")}
            className="size-4 cursor-pointer accent-primary"
          />
        );
      },
      enableSorting: false,
      enableHiding: false,
      maxSize: 56,
    },
    {
      id: "surveillanceTypeName",
      accessorKey: "surveillanceTypeName",
      header: ({ column }) => (
        <ATableColumnHeader
          column={column}
          label={t("detail.surveillanceTable.surveillanceType")}
        />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => row.original.surveillanceTypeName,
      maxSize: 160,
    },
    {
      id: "surveillanceName",
      accessorKey: "periodGroupName",
      header: ({ column }) => (
        <ATableColumnHeader
          column={column}
          label={t("detail.surveillanceTable.surveillanceName")}
        />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const surveillance = row.original;
        const controlPoints = row.original?.pointList ?? [];
        return (
          <ATree
            className="min-w-60"
            items={[
              {
                id: `period-group-${row.original.periodGroupId}`,
                label: (
                  <Link
                    to={serializeUrl(ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_TERM_INFO, {
                      pgid: String(surveillance.periodGroupId),
                      pid: String(detail?.pointId),
                    })}
                    className="text-blue-700 hover:underline"
                  >
                    <Body2 className="whitespace-normal">{row.original.periodGroupName}</Body2>
                  </Link>
                ),
                children: controlPoints.map((controlPoint, index) => ({
                  id: `control-point-${row.original.periodGroupId}-${controlPoint.pointId}-${index}`,
                  label: (
                    <Link
                      to={serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_CONTROL_DETAIL, {
                        pid: String(controlPoint.pointId),
                      })}
                      className="text-blue-700 hover:underline"
                    >
                      <Caption>{controlPoint.pointName}</Caption>
                    </Link>
                  ),
                })),
              },
            ]}
          />
        );
      },
      maxSize: 320,
    },
  ];

  if (detail?.demandFlg === 1) {
    columns.push(
      {
        id: "demandTypeName",
        accessorKey: "demandTypeName",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.surveillanceTable.demandType")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => row.original.demandTypeName,
      },
      {
        id: "level1",
        accessorKey: "upperAlertValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.surveillanceTable.level1")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => row.original.upperAlertValue,
      },
      {
        id: "level2",
        accessorKey: "upperAlertRestorationValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.surveillanceTable.level2")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => row.original.upperAlertRestorationValue,
      },
      {
        id: "level3",
        accessorKey: "lowerAlertValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.surveillanceTable.level3")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => row.original.lowerAlertValue,
      },
      {
        id: "level4",
        accessorKey: "lowerAlertRestorationValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.surveillanceTable.level4")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => row.original.lowerAlertRestorationValue,
      },
    );
  }

  if (detail?.demandFlg === 0 && detail.analogFlg === 1) {
    columns.push(
      {
        id: "upperOccurrence",
        accessorKey: "upperAlertValue",
        header: ({ column }) => (
          <ATableColumnHeader
            column={column}
            label={t("detail.surveillanceTable.upperOccurrence")}
          />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => row.original.upperAlertValue,
      },
      {
        id: "upperRecovery",
        accessorKey: "upperAlertRestorationValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.surveillanceTable.upperRecovery")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => row.original.upperAlertRestorationValue,
      },
      {
        id: "lowerOccurrence",
        accessorKey: "lowerAlertValue",
        header: ({ column }) => (
          <ATableColumnHeader
            column={column}
            label={t("detail.surveillanceTable.lowerOccurrence")}
          />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => row.original.lowerAlertValue,
      },
      {
        id: "lowerRecovery",
        accessorKey: "lowerAlertRestorationValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.surveillanceTable.lowerRecovery")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => row.original.lowerAlertRestorationValue,
      },
    );
  }

  columns.push(
    {
      id: "startTime",
      accessorKey: "upperAlertValue",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("detail.surveillanceTable.startTime")} />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => row.original.upperAlertValue,
    },
    {
      id: "endTime",
      accessorKey: "upperAlertRestorationValue",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("detail.surveillanceTable.endTime")} />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => row.original.upperAlertRestorationValue,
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
              onClick={(event) => {
                event.stopPropagation();
                setRowAction({ row, variant: "delete" });
              }}
            >
              <Trash2Icon className="size-5 text-red-500" />
            </AButton>
          </div>
        );
      },
    },
  );

  return columns;
};
