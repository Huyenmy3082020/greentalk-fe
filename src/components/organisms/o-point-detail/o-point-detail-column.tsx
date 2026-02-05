import { PointRenderCellDisplay } from "../o-point-list";
import {
  mapPointAlertLevelI18n,
  mapPointLockI18n,
  mapPointSecessionI18n,
  mapPointStatusI18n,
} from "../o-point-list/o-point-list-helper";

import { mapPointDetailSettingValue, mapTitleRecentValueChange } from "./o-point-detail-helper";

import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/configs";
import { PointView, type PointListPage } from "@/types";

interface GetOPointDetailColumnProps {
  t: TFunction;
  pointType: string;
}
export function getOPointDetailColumn({
  t,
  pointType,
}: GetOPointDetailColumnProps): ColumnDef<PointListPage>[] {
  const { showInfomation } = mapTitleRecentValueChange(pointType, t);

  const isTableDoDi = showInfomation === PointView.TABLE_DO_DI;
  const isTableAoAi = showInfomation === PointView.TABLE_AO_AI;

  const columns: ColumnDef<PointListPage>[] = [
    {
      id: "lastUpdate",
      enableColumnFilter: true,
      enableHiding: false,
      accessorKey: "lastUpdatedate",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("detailTable.date")} />,
      cell: ({ cell }) => cell.getValue<PointListPage["lastUpdate"]>() ?? EMPTY_DATA,
      maxSize: 200,
    },
    {
      id: "operationLock",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("detailTable.lock")} />,
      accessorKey: "operationLock",
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ row }) =>
        PointRenderCellDisplay({
          text: mapPointLockI18n(row.original.operationLock?.pointOperationLock, t),
          color: row?.original?.operationLock?.color,
        }),
      maxSize: 140,
    },
    {
      id: "pointSecession",
      enableColumnFilter: true,
      enableHiding: false,
      accessorKey: "pointSecession",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("detailTable.secession")} />
      ),
      cell: ({ row }) =>
        PointRenderCellDisplay({
          text: mapPointSecessionI18n(row.original.pointSecession?.pointSecession, t),
          color: row?.original?.pointSecession?.color,
        }),
      maxSize: 140,
    },
  ];

  if (isTableDoDi) {
    columns.push(
      {
        id: "pointStatus",
        accessorKey: "pointStatus",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detailTable.status")} />
        ),
        enableColumnFilter: true,
        enableHiding: false,
        cell: ({ row }) => {
          const display = mapPointStatusI18n(row?.original, t);
          const isDash = display.text === EMPTY_DATA;

          return PointRenderCellDisplay({
            text: display.text || EMPTY_DATA,
            color: isDash ? undefined : (display.color ?? row?.original?.pointStatus?.color),
            backColor: isDash
              ? undefined
              : (display.backColor ?? row.original.pointStatus.backColor),
          });
        },
        maxSize: 360,
      },
      {
        id: "alert",
        accessorKey: "alert",
        enableColumnFilter: true,
        enableHiding: false,
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("detailTable.alert")} />
        ),
        cell: ({ row }) =>
          PointRenderCellDisplay({
            text: mapPointAlertLevelI18n(row?.original?.alert?.alert, t),
            color: row?.original?.alert?.fontColor,
          }),
        maxSize: 140,
      },
    );
  }

  if (isTableAoAi) {
    columns.push({
      accessorKey: "analogValue",
      minSize: 180,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("detailTable.analogValue")} />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const analogValue = row?.original?.analogValue;

        return (
          <div className="flex justify-between items-center gap-2">
            <Body2>{mapPointDetailSettingValue(analogValue, t) ?? EMPTY_DATA}</Body2>
          </div>
        );
      },
    });
  }

  return columns;
}
