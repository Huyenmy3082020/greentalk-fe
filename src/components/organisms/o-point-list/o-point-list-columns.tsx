import { SquarePenIcon } from "lucide-react";
import { Link } from "react-router";

import { PointRenderCellDisplay } from "./o-point-render-display";

import type { PointListPage } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { APopupWindow } from "@/components/atoms/a-popup";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import {
  canShowAnalogControlIcon,
  canShowDoControlIcon,
  mapPointAlertLevelI18n,
  mapPointLockI18n,
  mapPointSecessionI18n,
  mapPointStatusI18n,
} from "@/components/organisms/o-point-list/o-point-list-helper";
import { EMPTY_DATA, ROUTES } from "@/lib/configs";
import { TABLE_CONFIG } from "@/lib/configs/table";
import { serializeUrl } from "@/lib/search-params";

interface Props {
  t: TFunction;
  canViewIndividual: boolean;
  canViewPointDetail: boolean;
}

export function getOPointListTableColumn({
  t,
  canViewPointDetail,
  canViewIndividual,
}: Props): ColumnDef<PointListPage>[] {
  return [
    {
      id: "pointName",
      accessorKey: "pointName",
      minSize: 270,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointName")} />,
      cell: ({ row }) => {
        const pointName = row?.original?.pointName;
        const pointId = row?.original?.pointId;

        return (
          <div className="flex justify-between items-center gap-2">
            <Body2 className="truncate">{pointName}</Body2>
            <Link
              to={serializeUrl(ROUTES.DASHBOARD.LIST.POINT_DETAIL, {
                pid: String(pointId),
              })}
            >
              <SquarePenIcon className="size-5 text-primary" />
            </Link>
          </div>
        );
      },
      enableColumnFilter: true,
      enableHiding: false,
    },

    {
      accessorKey: "pointType",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointType")} />,
      enableColumnFilter: true,
      enableHiding: false,
      minSize: 124,
      cell: ({ row }) => {
        const pointType = row?.original?.pointTypeName;
        return (
          <div className="flex justify-between items-center gap-2">
            <Body2>{pointType ?? TABLE_CONFIG.cellEmpty}</Body2>
          </div>
        );
      },
    },
    {
      id: "pointStatus",
      accessorKey: "pointStatus",

      header: ({ column }) => (
        <ATableColumnHeader
          column={column}
          label={t("pointStatus")}
          subLabel={t("subPointStatus")}
        />
      ),
      enableColumnFilter: true,
      enableHiding: false,
      maxSize: 360,
      cell: ({ row }) => {
        const point = row.original;
        const display = mapPointStatusI18n(point, t);
        const isDash = display.text === TABLE_CONFIG.cellEmpty;

        const isIcon = canShowDoControlIcon(point, canViewIndividual);
        const pointId = point.pointId;
        const pointType = point.pointTypeName;

        return (
          <div className="flex justify-between items-center gap-2">
            {PointRenderCellDisplay({
              text: display.text || TABLE_CONFIG.cellEmpty,
              color: isDash ? undefined : (display.color ?? point.pointStatus?.color),
              backColor: isDash ? undefined : (display.backColor ?? point.pointStatus?.backColor),
            })}

            {isIcon && (
              <APopupWindow
                variant="ghost"
                className="hover:bg-transparent"
                url={serializeUrl(ROUTES.DASHBOARD.CONTROL.SETTINGS_POPUP, {
                  id: String(pointId),
                  type: String(pointType),
                })}
              >
                <SquarePenIcon className="size-5 text-primary" />
              </APopupWindow>
            )}
          </div>
        );
      },
    },

    {
      id: "pulseValue",
      minSize: 180,
      accessorKey: "pulseValue",
      enableColumnFilter: true,
      enableHiding: false,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("pulseValue")} subLabel={t("subPulseValue")} />
      ),
      cell: ({ row }) => {
        const pulseValue = row.original.pulseValue;
        const subValue = row.original.pulseDeviceValue;
        return (
          <div>
            <Body2>{pulseValue ?? TABLE_CONFIG.cellEmpty}</Body2>

            {subValue !== "" && <Body2>({subValue === null ? EMPTY_DATA : subValue})</Body2>}
          </div>
        );
      },
    },
    {
      accessorKey: "analogValue",
      minSize: 180,
      header: ({ column }) => (
        <ATableColumnHeader
          column={column}
          label={t("analogValue")}
          subLabel={t("subAnalogValue")}
        />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const analogValue = row?.original?.analogValue;

        const pointId = row?.original?.pointId;
        const showIcon = canShowAnalogControlIcon(row.original, canViewPointDetail);
        const pointType = row?.original?.pointTypeName;
        return (
          <div className="flex justify-between items-center gap-2 ">
            <Body2>{analogValue ?? TABLE_CONFIG.cellEmpty}</Body2>
            {showIcon && (
              <APopupWindow
                variant="ghost"
                className="hover:bg-transparent"
                url={serializeUrl(ROUTES.DASHBOARD.CONTROL.SETTINGS_POPUP, {
                  id: String(pointId),
                  type: String(pointType),
                })}
              >
                <SquarePenIcon className="size-5 text-primary" />
              </APopupWindow>
            )}
          </div>
        );
      },
    },
    {
      id: "operationLock",
      header: ({ column }) => (
        <ATableColumnHeader
          column={column}
          label={t("operationLock")}
          subLabel={t("subOperationLock")}
        />
      ),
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
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointSecession")} />,
      cell: ({ row }) =>
        PointRenderCellDisplay({
          text: mapPointSecessionI18n(row.original.pointSecession?.pointSecession, t),
          color: row?.original?.pointSecession?.color,
        }),
      maxSize: 140,
    },
    {
      id: "alert",
      accessorKey: "alert",
      enableColumnFilter: true,
      enableHiding: false,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("alert")} />,
      cell: ({ row }) =>
        PointRenderCellDisplay({
          text: mapPointAlertLevelI18n(row?.original?.alert?.alert, t),
          color: row?.original?.alert?.fontColor,
          backColor: row?.original?.alert?.backColor,
          isAlert: true,
        }),
      maxSize: 140,
    },
    {
      id: "lastUpdate",
      enableColumnFilter: true,
      enableHiding: false,
      accessorKey: "lastUpdate",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("lastUpdate")} />,
      cell: ({ cell }) => cell.getValue<PointListPage["lastUpdate"]>() ?? TABLE_CONFIG.cellEmpty,
      maxSize: 200,
    },
  ];
}
