import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";

import type { ColumnDef, Row } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ATableColumnHeader, type ATableRowsAction } from "@/components/atoms/a-table";
import { ATree } from "@/components/atoms/a-tree";
import { Body2 } from "@/components/atoms/a-typography";
import { ROUTES, serializeUrl, TABLE_CONFIG } from "@/lib/configs";
import { cn } from "@/lib/utils";
import { GroupTypeValue, type PointGroupInfoResponse } from "@/types";

interface GetOPointGroupTableColumnProps {
  t: TFunction;
  setRowsAction: (rowsAction: ATableRowsAction<PointGroupInfoResponse>) => void;
  canDelete?: boolean;
}

export function getOPointGroupTableColumn({
  t,
  setRowsAction,
  canDelete,
}: GetOPointGroupTableColumnProps): ColumnDef<PointGroupInfoResponse>[] {
  return [
    {
      accessorKey: "groupId",
      maxSize: 70,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("groupId")} />,
      cell: ({ row }) => <Body2>{row.original.groupId ?? TABLE_CONFIG.cellEmpty}</Body2>,
    },

    {
      accessorKey: "groupKind",
      minSize: 180,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("groupKind")} />,
      cell: ({ row }) => (
        <Body2>
          {row.original.groupKind
            ? row.original.groupKind === GroupTypeValue.MAIN
              ? t("table.type.main")
              : t("table.type.sub")
            : TABLE_CONFIG.cellEmpty}
        </Body2>
      ),
    },

    {
      accessorKey: "groupName",
      minSize: 260,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointName")} />,
      cell: ({ row }) => {
        const { groupId, groupName, registerPointList } = row.original;

        const editLink = (
          <Link
            to={serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_GROUP_EDIT, {
              gid: String(groupId),
            })}
          >
            <SquarePenIcon className="size-5 text-primary" />
          </Link>
        );

        if (registerPointList && registerPointList.length > 0) {
          return (
            <div className="flex gap-2 w-full justify-between">
              <ATree
                items={[
                  {
                    id: String(groupId),
                    label: (
                      <div className="flex items-center w-full flex-1 justify-between gap-2">
                        <Body2>{groupName}</Body2>
                      </div>
                    ),
                    children: registerPointList.map((child) => ({
                      id: String(child.pointId),
                      label: <Body2>{child.pointName}</Body2>,
                    })),
                  },
                ]}
              />
              {editLink}
            </div>
          );
        }

        return (
          <div className="flex items-center justify-between gap-2">
            <Body2>{groupName}</Body2>
            {editLink}
          </div>
        );
      },
    },

    {
      accessorKey: "registerPointNumber",
      minSize: 150,
      enableSorting: true,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("registeredPointCount")} />
      ),
      cell: ({ row }) => <Body2>{row.original.registerPointNumber}</Body2>,
    },

    {
      accessorKey: "note",
      minSize: 310,
      enableSorting: true,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("notes")} />,
      cell: ({ row }) => (
        <Body2 className="whitespace-pre-line">{row.original.note || TABLE_CONFIG.cellEmpty}</Body2>
      ),
    },
    ...(canDelete
      ? [
          {
            id: "actions",
            accessorKey: "actions",
            header: () => null,
            enableColumnFilter: false,
            enableHiding: false,
            maxSize: 64,
            cell: ({ row }: { row: Row<PointGroupInfoResponse> }) => {
              const isDeletable = row.original.delete !== 0;

              return (
                <div className="flex items-center justify-end">
                  <AButton
                    variant="ghost"
                    size="icon-sm"
                    disabled={!isDeletable}
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation();
                      setRowsAction({ rows: [row], variant: "delete" });
                    }}
                  >
                    <Trash2Icon
                      className={cn("size-5", isDeletable ? "text-red-500" : "text-gray-200")}
                    />
                  </AButton>
                </div>
              );
            },
          } satisfies ColumnDef<PointGroupInfoResponse>,
        ]
      : []),
  ];
}
