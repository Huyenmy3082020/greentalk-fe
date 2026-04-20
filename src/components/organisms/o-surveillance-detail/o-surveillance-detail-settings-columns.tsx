import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";

import { getSurveillanceTypeName } from "./o-surveillance-detail.helper";

import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ATableColumnHeader, type ATableRowAction } from "@/components/atoms/a-table";
import { ATree } from "@/components/atoms/a-tree";
import { Body2, Caption } from "@/components/atoms/a-typography";
import { ROUTES, serializeUrl } from "@/lib/configs";
import { EMPTY_DATA } from "@/lib/constants";
import {
  type SurveillanceDetailSettings,
  type SurveillanceDetail,
  type SurveillanceTermTypeType,
  SurveillanceTypeKey,
  ScheduleCycle,
} from "@/types";

interface Props {
  t: TFunction;
  detail?: SurveillanceDetail;
  surveillanceType: SurveillanceTermTypeType;
  selectRow: SurveillanceDetailSettings | null;
  onSelectRow: (selectRow: SurveillanceDetailSettings | null) => void;
  setRowAction: (rowsAction: ATableRowAction<SurveillanceDetailSettings>) => void;
  expandedStates: Map<number, Set<string>>;
  onExpandChange: (periodGroupId: number, expandedIds: Set<string>) => void;
}

export const getOSurveillanceDetailSettingsColumns = ({
  t,
  detail,
  selectRow,
  surveillanceType,
  onSelectRow,
  setRowAction,
  expandedStates,
  onExpandChange,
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
      cell: ({ row }) => {
        const surveillanceTypeKey = row?.original?.surveillanceTypeKey;
        if (surveillanceTypeKey) {
          const surveillanceTypeName = getSurveillanceTypeName(surveillanceTypeKey, t);
          return t(surveillanceTypeName);
        }
        return EMPTY_DATA;
      },
      maxSize: 320,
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
        const surveillanceTypeKey = row?.original?.surveillanceTypeKey;
        const scheduleCycleType =
          surveillanceTypeKey === SurveillanceTypeKey.CYCLE
            ? ScheduleCycle.CYCLE
            : surveillanceTypeKey === SurveillanceTypeKey.SCHEDULE
              ? ScheduleCycle.SCHEDULE
              : null;

        const periodGroupId = Number(surveillance.periodGroupId);
        const expandedIds = expandedStates.get(periodGroupId) || new Set();

        return (
          <div className="flex justify-between items-start gap-4">
            <ATree
              className="min-w-60"
              onExpandedChange={(ids) => {
                onExpandChange(periodGroupId, ids);
              }}
              expandedIds={expandedIds}
              items={[
                {
                  id: `period-group-${row.original.periodGroupId}`,
                  label: <Body2>{row.original.periodGroupName}</Body2>,

                  children: controlPoints.map((controlPoint, index) => ({
                    id: `control-point-${row.original.periodGroupId}-${controlPoint.pointId}-${index}`,

                    label:
                      controlPoint.userCheck === 0 ? (
                        <Caption className="truncate text-muted-foreground">
                          {controlPoint.pointName}
                        </Caption>
                      ) : (
                        <Link
                          to={serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_CONTROL_DETAIL, {
                            pid: String(controlPoint.pointId),
                          })}
                          className="text-blue-700 hover:underline truncate"
                        >
                          <Caption>{controlPoint.pointName}</Caption>
                        </Link>
                      ),
                  })),
                },
              ]}
            />
            <Link
              to={serializeUrl(ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_TERM_INFO, {
                pgid: String(surveillance.periodGroupId),
                pid: String(detail?.pointId),
                suType: String(surveillanceType),
                scheduleCycleType: scheduleCycleType,
              })}
            >
              <SquarePenIcon className="size-5 text-primary" />
            </Link>
          </div>
        );
      },
      maxSize: 480,
    },
  ];

  if (detail?.demandFlg === 1) {
    columns.push(
      {
        id: "desiredValue",
        accessorKey: "desiredValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.surveillanceTable.desiredValue")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => {
          if (!row.original?.desiredValue) return EMPTY_DATA;
          return <Body2>{row.original?.desiredValue}</Body2>;
        },
      },
      {
        id: "level1",
        accessorKey: "upperAlertValue",
        header: ({ column }) => (
          <ATableColumnHeader
            column={column}
            label={t("detail.surveillanceTable.level1")}
            subLabel={t("detail.surveillanceTable.triggerRecovery1")}
          />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => {
          const level1Array = row.original?.upperAlertValue;
          if (!level1Array[0]) return EMPTY_DATA;
          return (
            <div className="flex flex-col">
              {level1Array.map((level1) => (
                <span>{level1}</span>
              ))}
            </div>
          );
        },
      },
      {
        id: "level2",
        accessorKey: "upperAlertRestorationValue",
        header: ({ column }) => (
          <ATableColumnHeader
            column={column}
            label={t("detail.surveillanceTable.level2")}
            subLabel={t("detail.surveillanceTable.triggerRecovery2")}
          />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => {
          const level2Array = row.original?.upperAlertRestorationValue;
          if (!level2Array[0]) return EMPTY_DATA;
          return (
            <div className="flex flex-col">
              {level2Array.map((level2) => (
                <span>{level2}</span>
              ))}
            </div>
          );
        },
      },
      {
        id: "level3",
        accessorKey: "lowerAlertValue",
        header: ({ column }) => (
          <ATableColumnHeader
            column={column}
            label={t("detail.surveillanceTable.level3")}
            subLabel={t("detail.surveillanceTable.triggerRecovery3")}
          />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => {
          const level3Array = row.original?.lowerAlertValue;
          if (!level3Array[0]) return EMPTY_DATA;
          return (
            <div className="flex flex-col">
              {level3Array.map((level3) => (
                <span>{level3}</span>
              ))}
            </div>
          );
        },
      },
      {
        id: "level4",
        accessorKey: "lowerAlertRestorationValue",
        header: ({ column }) => (
          <ATableColumnHeader
            column={column}
            label={t("detail.surveillanceTable.level4")}
            subLabel={t("detail.surveillanceTable.triggerRecovery4")}
          />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => {
          const level4Array = row.original?.lowerAlertRestorationValue;
          if (!level4Array[0]) return EMPTY_DATA;
          return (
            <div className="flex flex-col">
              {level4Array.map((level4) => (
                <span>{level4}</span>
              ))}
            </div>
          );
        },
      },
    );
  } else if (detail?.demandFlg === 0 && detail.analogFlg === 1) {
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
        cell: ({ row }) => {
          const upperOccurrenceArray = row.original?.upperAlertValue;
          if (!upperOccurrenceArray[0]) return EMPTY_DATA;
          return (
            <div className="flex flex-col">
              {upperOccurrenceArray.map((upperOccurrence) => (
                <span>{upperOccurrence}</span>
              ))}
            </div>
          );
        },
      },
      {
        id: "upperRecovery",
        accessorKey: "upperAlertRestorationValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.surveillanceTable.upperRecovery")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => {
          const upperRecoveryArray = row.original?.upperAlertRestorationValue;
          if (!upperRecoveryArray[0]) return EMPTY_DATA;
          return (
            <div className="flex flex-col">
              {upperRecoveryArray.map((upperRecovery) => (
                <span>{upperRecovery}</span>
              ))}
            </div>
          );
        },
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
        cell: ({ row }) => {
          const lowerOccurrenceArray = row.original?.lowerAlertValue;
          if (!lowerOccurrenceArray[0]) return EMPTY_DATA;
          return (
            <div className="flex flex-col">
              {lowerOccurrenceArray.map((lowerOccurrence) => (
                <span>{lowerOccurrence}</span>
              ))}
            </div>
          );
        },
      },
      {
        id: "lowerRecovery",
        accessorKey: "lowerAlertRestorationValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.surveillanceTable.lowerRecovery")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => {
          const lowerRecoveryArray = row.original?.lowerAlertRestorationValue;
          if (!lowerRecoveryArray[0]) return EMPTY_DATA;
          return (
            <div className="flex flex-col">
              {lowerRecoveryArray.map((lowerRecovery) => (
                <span>{lowerRecovery}</span>
              ))}
            </div>
          );
        },
      },
    );
  } else {
    columns.push(
      {
        id: "startTime",
        accessorKey: "upperAlertValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.surveillanceTable.startTime")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => {
          const startTimeArray = row.original?.upperAlertValue;
          if (!startTimeArray[0]) return EMPTY_DATA;
          return startTimeArray[0];
        },
      },
      {
        id: "endTime",
        accessorKey: "upperAlertRestorationValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.surveillanceTable.endTime")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => {
          const endTimeArray = row.original?.upperAlertRestorationValue;
          if (!endTimeArray[0]) return EMPTY_DATA;
          return endTimeArray[0];
        },
      },
    );
  }

  columns.push({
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
  });

  return columns;
};
