import type { SurveillanceDetailSettings, SurveillanceDetailModeType } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";

interface Props {
  t: TFunction;
  mode: SurveillanceDetailModeType;
  selectRow: SurveillanceDetailSettings | null;
  onSelectRow: (selectRow: SurveillanceDetailSettings | null) => void;
}

export const getOSurveillanceDetailSettingsColumns = ({
  t,
  mode,
  selectRow,
  onSelectRow,
}: Props): ColumnDef<SurveillanceDetailSettings>[] => {
  const sharedColumns: ColumnDef<SurveillanceDetailSettings>[] = [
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
    // {
    //   id: "surveillanceName",
    //   accessorKey: "periodGroupName",
    //   header: ({ column }) => (
    //     <ATableColumnHeader
    //       column={column}
    //       label={t("detail.surveillanceTable.surveillanceName")}
    //     />
    //   ),
    //   enableColumnFilter: false,
    //   enableHiding: false,
    //   cell: ({ row }) => {
    //     const controlPoints = row.original.controlPoints;

    //     return (
    //       <ATree
    //         items={[
    //           {
    //             id: `period-group-${row.original.periodGroupId}`,
    //             label: (
    //               <Body2 className="whitespace-normal">
    //                 {toDisplayValue(row.original.periodGroupName)}
    //               </Body2>
    //             ),
    //             children:
    //               controlPoints.length > 0
    //                 ? controlPoints.map((controlPoint, index) => ({
    //                     id: `control-point-${row.original.periodGroupId}-${controlPoint.pointId}-${index}`,
    //                     label: controlPoint.canAccessControlDetail ? (
    //                       <Link
    //                         to={serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_CONTROL_DETAIL, {
    //                           pid: String(controlPoint.pointId),
    //                         })}
    //                         className="text-primary hover:underline"
    //                       >
    //                         {controlPoint.pointName}
    //                       </Link>
    //                     ) : (
    //                       <Body2 className="whitespace-normal">{controlPoint.pointName}</Body2>
    //                     ),
    //                   }))
    //                 : [
    //                     {
    //                       id: `control-point-${row.original.periodGroupId}-empty`,
    //                       label: (
    //                         <Body2 className="whitespace-normal">{toDisplayValue(null)}</Body2>
    //                       ),
    //                     },
    //                   ],
    //           },
    //         ]}
    //       />
    //     );
    //   },
    //   maxSize: 360,
    // },
  ];

  if (mode === "demand") {
    return [
      ...sharedColumns,
      // {
      //   id: "desiredValue",
      //   accessorKey: "desiredValue",
      //   header: ({ column }) => (
      //     <ATableColumnHeader column={column} label={t("detail.surveillanceTable.desiredValue")} />
      //   ),
      //   enableColumnFilter: false,
      //   enableHiding: false,
      //   cell: ({ row }) => row.original.desiredValue,
      // },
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
    ];
  }

  if (mode === "analog") {
    return [
      ...sharedColumns,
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
    ];
  }

  return [
    ...sharedColumns,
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
  ];
};
