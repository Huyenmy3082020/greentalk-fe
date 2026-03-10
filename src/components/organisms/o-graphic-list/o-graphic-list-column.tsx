import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";

import type { GraphicObjectList } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button/a-button";
import { ATableColumnHeader, type ATableRowsAction } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { ROUTES, serializeUrl, TABLE_CONFIG } from "@/lib/configs";
import { formatDateTime } from "@/lib/helpers";

interface Props {
  t: TFunction;
  setRowsAction: (rowsAction: ATableRowsAction<GraphicObjectList>) => void;
}

export function getOGraphicListTableColumn({
  t,
  setRowsAction,
}: Props): ColumnDef<GraphicObjectList>[] {
  return [
    {
      id: "graphicId",
      accessorKey: "graphicId",
      minSize: 140,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.graphicId")} />,
      cell: ({ row }) => {
        const graphicId = row?.original?.graphicId;

        return (
          <div className="flex justify-between gap-2">
            <Body2 className="truncate">{graphicId ?? TABLE_CONFIG.cellEmpty}</Body2>
          </div>
        );
      },
      enableColumnFilter: true,
      enableHiding: false,
    },
    {
      id: "graphicName",
      accessorKey: "graphicName",
      minSize: 270,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.graphicName")} />,
      cell: ({ row }) => {
        const graphicName = row?.original?.graphicName;

        return (
          <div className="flex items-center justify-between">
            <span>{graphicName ?? TABLE_CONFIG.cellEmpty}</span>

            <Link
              to={serializeUrl(ROUTES.DASHBOARD.GRAPHIC.EDIT, {
                grid: String(row.original.graphicId),
              })}
              state={{ graphic: { ...row.original } }}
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
      id: "sortNo",
      accessorKey: "sortNo",
      minSize: 140,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.sortNo")} />,
      cell: ({ row }) => {
        const sortNo = row?.original?.sortNo;

        return (
          <div className="flex justify-between gap-2">
            <Body2 className="truncate">{sortNo ?? TABLE_CONFIG.cellEmpty}</Body2>
          </div>
        );
      },
      enableColumnFilter: true,
      enableHiding: false,
    },
    {
      id: "updateTime",
      accessorKey: "updateTime",
      minSize: 270,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.updateTime")} />,
      cell: ({ row }) => {
        const updateTime = row?.original?.updateTime;

        return (
          <div className="flex justify-between gap-2">
            <Body2 className="truncate">
              {formatDateTime(updateTime, "DISPLAY_WITH_TIME") ?? TABLE_CONFIG.cellEmpty}
            </Body2>
          </div>
        );
      },
      enableColumnFilter: true,
      enableHiding: false,
    },
    {
      id: "actions",
      header: () => null,
      enableColumnFilter: false,
      enableHiding: false,
      maxSize: 40,
      cell: ({ row }) => (
        <div className="flex items-center justify-end">
          <AButton
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.stopPropagation();
              setRowsAction({ rows: [row], variant: "delete" });
            }}
          >
            <Trash2Icon className="size-5 text-red-500" />
          </AButton>
        </div>
      ),
    },
  ];
}
