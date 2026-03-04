import { toDisplayDateTime, toDisplayValue } from "./o-surveillance-info-detail.helper";

import type { SurveillanceInfoAlertHistory, SurveillanceInfoDetailMode } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";

interface GetOSurveillanceInfoDetailAlertColumnsProps {
  t: TFunction;
  mode: SurveillanceInfoDetailMode;
}

export const getOSurveillanceInfoDetailAlertColumns = ({
  t,
  mode,
}: GetOSurveillanceInfoDetailAlertColumnsProps): ColumnDef<SurveillanceInfoAlertHistory>[] => {
  const columns: ColumnDef<SurveillanceInfoAlertHistory>[] = [
    {
      id: "alertOutbreakTime",
      accessorKey: "alertOutbreakTime",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("detail.alertTable.outbreakTime")} />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => toDisplayDateTime(row.original.alertOutbreakTime),
      maxSize: 220,
    },
  ];

  if (mode === "demand") {
    columns.push(
      {
        id: "demandAnticipationValue",
        accessorKey: "demandAnticipationValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.alertTable.demandAnticipation")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => toDisplayValue(row.original.demandAnticipationValue),
      },
      {
        id: "alertValue",
        accessorKey: "alertValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.alertTable.alertValue")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => toDisplayValue(row.original.alertValue),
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
      cell: ({ row }) => toDisplayValue(row.original.alertTypeName),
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
      cell: ({ row }) => toDisplayValue(row.original.alertLevelName),
    },
    {
      id: "alertRestorationTime",
      accessorKey: "alertRestorationTime",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("detail.alertTable.restorationTime")} />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => toDisplayDateTime(row.original.alertRestorationTime),
      maxSize: 220,
    },
  );

  return columns;
};
