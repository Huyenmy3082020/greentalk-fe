import { getAlertLevelLabel } from "./o-alarm-helper";
import { OAlarmRowAction } from "./o-alarm-row-action";

import type { Alarm } from "@/types/alarm.type";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { DATE_FORMATS } from "@/lib/configs";
import { TABLE_CONFIG } from "@/lib/configs/table";
import { formatDateTime } from "@/lib/format";

interface GetOAlarmListTableColumnProps {
  t: TFunction;
  onUpdate: (alarm: Alarm) => void;
}

export function getOAlarmListTableColumn({
  t,
  onUpdate,
}: GetOAlarmListTableColumnProps): ColumnDef<Alarm>[] {
  return [
    {
      accessorKey: "alertOutbreakTime",
      minSize: 200,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("alarm.outbreakTime")} />
      ),
      cell: ({ getValue }) =>
        formatDateTime(getValue<string>(), DATE_FORMATS.DISPLAY_WITH_TIME_V2) ??
        TABLE_CONFIG.cellEmpty,
    },
    {
      accessorKey: "alertRestorationTime",
      minSize: 200,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("alarm.restorationTime")} />
      ),
      cell: ({ getValue }) =>
        formatDateTime(getValue<string>(), DATE_FORMATS.DISPLAY_WITH_TIME_V2) ??
        TABLE_CONFIG.cellEmpty,
    },
    {
      accessorKey: "alertCheckTime",
      minSize: 200,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("alarm.checkTime")} />,
      cell: ({ getValue }) =>
        formatDateTime(getValue<string>(), DATE_FORMATS.DISPLAY_WITH_TIME_V2) ??
        TABLE_CONFIG.cellEmpty,
    },
    {
      accessorKey: "alertLevel",
      minSize: 160,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("alarm.level")} />,
      cell: ({ getValue }) => {
        const level = getValue<number>();
        const label = getAlertLevelLabel(t, level);
        return label ? <Body2>{label}</Body2> : TABLE_CONFIG.cellEmpty;
      },
    },
    {
      accessorKey: "eventMessage",
      minSize: 220,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("alarm.message")} />,
      cell: ({ getValue }) => <Body2>{getValue<string>() ?? TABLE_CONFIG.cellEmpty}</Body2>,
    },
    {
      accessorKey: "eventTitle",
      minSize: 180,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("alarm.pointName")} />,
      cell: ({ getValue }) => <Body2>{getValue<string>() ?? TABLE_CONFIG.cellEmpty}</Body2>,
    },
    {
      accessorKey: "userId",
      minSize: 160,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("alarm.confirmUser")} />,
      cell: ({ getValue }) => getValue<string | null>() ?? TABLE_CONFIG.cellEmpty,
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
          <div className="flex justify-end pr-1">
            <OAlarmRowAction alarm={row.original} onUpdate={onUpdate} />
          </div>
        );
      },
    },
  ];
}
