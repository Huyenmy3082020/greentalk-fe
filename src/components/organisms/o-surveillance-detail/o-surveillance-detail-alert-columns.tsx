import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import {
  SurveillanceDetailMode,
  type SurveillanceDetailAlertHistory,
  type SurveillanceDetailModeType,
} from "@/types";

interface Props {
  t: TFunction;
  mode: SurveillanceDetailModeType;
}

export const getOSurveillanceInfoDetailAlertColumns = ({
  t,
  mode,
}: Props): ColumnDef<SurveillanceDetailAlertHistory>[] => {
  const columns: ColumnDef<SurveillanceDetailAlertHistory>[] = [
    {
      id: "alertOutbreakTime",
      accessorKey: "alertOutbreakTime",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("detail.alertTable.outbreakTime")} />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => row.original.alertOutbreakTime,
      maxSize: 220,
    },
  ];

  if (mode === SurveillanceDetailMode.DEMAND) {
    columns.push(
      {
        id: "demandAnticipationValue",
        accessorKey: "demandAnticipationValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.alertTable.demandAnticipation")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => row.original.demandAnticipationValue,
      },
      {
        id: "alertValue",
        accessorKey: "alertValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.alertTable.alertValue")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => row.original.alertValue,
      },
    );
  } else {
    columns.push({
      id: "alertTypeName",
      accessorKey: "alertTypeName",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("detail.alertTable.alertType")} />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => row.original.alertTypeName,
    });
  }

  columns.push(
    {
      id: "alertLevelName",
      accessorKey: "alertLevelName",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("detail.alertTable.alertLevel")} />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => row.original.alertLevelName,
    },
    {
      id: "alertRestorationTime",
      accessorKey: "alertRestorationTime",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("detail.alertTable.restorationTime")} />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => row.original.alertRestorationTime,
      maxSize: 220,
    },
  );

  return columns;
};
