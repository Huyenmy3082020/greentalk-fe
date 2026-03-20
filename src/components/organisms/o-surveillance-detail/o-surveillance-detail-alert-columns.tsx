import { isNaN } from "lodash-es";

import { getAlertLevelName, getAlertTypeName } from "../o-alarm/o-alarm-helper";

import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { EMPTY_DATA } from "@/lib/constants";
import { formatDateTime } from "@/lib/helpers";
import { type SurveillanceDetail, type SurveillanceDetailAlertHistory } from "@/types";

interface Props {
  t: TFunction;
  detail?: SurveillanceDetail;
}

export const getOSurveillanceInfoDetailAlertColumns = ({
  t,
  detail,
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
      cell: ({ row }) => {
        const alertOutbreakTime = row.original?.alertOutbreakTime;
        if (!alertOutbreakTime) return EMPTY_DATA;
        return formatDateTime(alertOutbreakTime, "DISPLAY_WITH_TIME");
      },
      maxSize: 220,
    },
  ];

  if (detail?.demandFlg === 1) {
    columns.push(
      {
        id: "demandAnticipationValue",
        accessorKey: "demandAnticipationValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.alertTable.demandAnticipation")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => row.original?.demandAnticipationValue ?? EMPTY_DATA,
      },
      {
        id: "alertValue",
        accessorKey: "alertValue",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detail.alertTable.alertValue")} />
        ),
        enableColumnFilter: false,
        enableHiding: false,
        cell: ({ row }) => row.original?.alertValue ?? EMPTY_DATA,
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
      cell: ({ row }) => {
        const alertType = row?.original?.alertType;
        if (isNaN(alertType)) return EMPTY_DATA;
        return getAlertTypeName(t, alertType);
      },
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
      cell: ({ row }) => {
        const alertLevel = row.original?.alertLevel;
        if (isNaN(alertLevel)) return EMPTY_DATA;
        return getAlertLevelName(t, alertLevel);
      },
    },
    {
      id: "alertRestorationTime",
      accessorKey: "alertRestorationTime",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("detail.alertTable.restorationTime")} />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const alertRestorationTime = row.original?.alertRestorationTime;
        if (!alertRestorationTime) return EMPTY_DATA;
        return formatDateTime(alertRestorationTime, "DISPLAY_WITH_TIME");
      },
      maxSize: 220,
    },
  );

  return columns;
};
