import { SquarePenIcon } from "lucide-react";
import { Link } from "react-router";

import { PointRenderCellDisplay } from "./o-point-render-display";
import { getPointStatusText, mapPointStatusI18n } from "./o-point-render-display-status";

import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import {
  canShowAnalogControlIcon,
  canShowDoControlIcon,
  mapPointAlertLevelI18n,
  mapPointLockI18n,
  mapPointSecessionI18n,
} from "@/components/organisms/o-point-list/o-point-list-helper";
import { serializeUrl, ROUTES, TABLE_CONFIG } from "@/lib/configs";
import { EMPTY_DATA } from "@/lib/constants";
import { PointType, type PointListPage } from "@/types";

interface Props {
  t: TFunction;
  canViewIndividual: boolean;
  canViewPointDetail: boolean;
  handleOpenIndividual: (pointId: number) => void;
}

export function getOPointListTableColumn({
  t,
  canViewPointDetail,
  canViewIndividual,
  handleOpenIndividual,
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
        const pointType = row?.original?.pointTypeName;

        return (
          <div className="flex justify-between gap-2">
            <Body2 className="truncate">{pointName}</Body2>

            {pointType !== PointType.UNKNOWN && (
              <Link
                to={serializeUrl(ROUTES.DASHBOARD.LIST.POINT_DETAIL, {
                  pid: String(pointId),
                })}
              >
                <SquarePenIcon className="size-5 cursor-pointer text-primary" />
              </Link>
            )}
          </div>
        );
      },
      enableColumnFilter: true,
      enableHiding: false,
    },

    {
      accessorKey: "pointTypeName",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointType")} />,
      enableColumnFilter: true,
      enableHiding: false,
      minSize: 124,
      cell: ({ row }) => {
        const pointType = row?.original?.pointTypeName;

        const isUnknown = !pointType || pointType === PointType.UNKNOWN;

        const displayPointType = isUnknown ? t("noType") : pointType;

        return (
          <Body2
            style={{
              color: isUnknown ? "#FF0000" : undefined,
            }}
          >
            {displayPointType}
          </Body2>
        );
      },
    },
    {
      id: "pointStatus",
      accessorKey: "pointStatus",
      accessorFn: (row) => getPointStatusText(row, t),
      sortingFn: "alphanumeric",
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

        const isIcon = canShowDoControlIcon(point, canViewIndividual);
        const pointId = point.pointId;

        const statusElement = mapPointStatusI18n(point, t);
        console.log(statusElement);
        return (
          <div className="flex justify-between gap-2">
            {statusElement}
            {isIcon && (
              <SquarePenIcon
                className="size-5 text-primary cursor-pointer"
                onClick={() => handleOpenIndividual(pointId)}
              />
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
        return (
          <div className="flex justify-between  gap-2 ">
            <Body2>{analogValue ?? TABLE_CONFIG.cellEmpty}</Body2>
            {showIcon && (
              <SquarePenIcon
                className="size-5 text-primary cursor-pointer"
                onClick={() => handleOpenIndividual(pointId)}
              />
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
      accessorFn: (row) => mapPointLockI18n(row.operationLock?.pointOperationLock, t) ?? EMPTY_DATA,
      sortingFn: "alphanumeric",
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
      accessorFn: (row) =>
        PointRenderCellDisplay({
          text: mapPointSecessionI18n(row.pointSecession?.pointSecession, t),
          color: row?.pointSecession?.color,
        }),
      sortingFn: "alphanumeric",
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
      header: ({ column }) => (
        <div className="min-w-[120px] md:min-w-[120px]">
          <ATableColumnHeader column={column} label={t("alert")} />
        </div>
      ),
      accessorKey: "alert",
      accessorFn: (row) => mapPointAlertLevelI18n(row.alert?.alert, t),
      sortingFn: "alphanumeric",
      enableColumnFilter: true,
      size: 200,
      enableHiding: false,
      cell: ({ row }) =>
        PointRenderCellDisplay({
          text: mapPointAlertLevelI18n(row.original.alert?.alert, t),
          color: row?.original?.alert?.fontColor,
          backColor: row?.original?.alert?.backColor,
          isAlert: true,
        }),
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
