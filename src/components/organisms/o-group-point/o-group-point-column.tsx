import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";

import type { PointGroupInfoResponse } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader, type ATableRowAction } from "@/components/atoms/a-table";
import { ATree } from "@/components/atoms/a-tree";
import { Body2 } from "@/components/atoms/a-typography";
import { ROUTES, serializeUrl, TABLE_CONFIG } from "@/lib/configs";

/** Default group (ID = 0) cannot be edited or deleted */
const DEFAULT_GROUP_ID = 0;

interface GetOPointGroupTableColumnProps {
  t: TFunction;
  setRowsAction: (rowsAction: ATableRowAction<PointGroupInfoResponse>) => void;
}

export function getOPointGroupTableColumn({
  t,
  setRowsAction,
}: GetOPointGroupTableColumnProps): ColumnDef<PointGroupInfoResponse>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <ACheckbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-0.5 size-5 border-[1.5px]"
        />
      ),
      cell: ({ row }) => (
        <ACheckbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-0.5 size-5"
        />
      ),
      enableSorting: false,
      enableHiding: false,
      maxSize: 56,
    },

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
      cell: ({ row }) => <Body2>{row.original.groupKind || TABLE_CONFIG.cellEmpty}</Body2>,
    },

    {
      accessorKey: "groupName",
      minSize: 260,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("groupName")} />,
      cell: ({ row }) => {
        const { groupId, groupName, registerPointList } = row.original;
        const isDefaultGroup = groupId === DEFAULT_GROUP_ID;

        const editLink = !isDefaultGroup ? (
          <Link
            to={serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_GROUP_EDIT, {
              gid: String(groupId),
            })}
          >
            <SquarePenIcon className="size-5 text-primary" />
          </Link>
        ) : null;

        if (registerPointList && registerPointList.length > 0) {
          return (
            <ATree
              items={[
                {
                  id: String(groupId),
                  label: (
                    <div className="flex items-center gap-2">
                      <Body2>{groupName}</Body2>
                      {editLink}
                    </div>
                  ),
                  children: registerPointList.map((child) => ({
                    id: String(child.pointId),
                    label: <Body2>{child.pointName}</Body2>,
                  })),
                },
              ]}
            />
          );
        }

        return (
          <div className="flex items-center gap-2">
            <Body2>{groupName}</Body2>
            {editLink}
          </div>
        );
      },
    },

    {
      accessorKey: "registerPointNumber",
      minSize: 180,
      enableSorting: true,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("registeredPointCount")} />
      ),
      cell: ({ row }) => (
        <Body2>{row.original.registerPointNumber || TABLE_CONFIG.cellEmpty}</Body2>
      ),
    },

    {
      accessorKey: "note",
      minSize: 300,
      enableSorting: false,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("notes")} />,
      cell: ({ row }) => (
        <Body2 className="whitespace-pre-line">{row.original.note || TABLE_CONFIG.cellEmpty}</Body2>
      ),
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: () => null,
      enableColumnFilter: false,
      enableHiding: false,
      maxSize: 64,
      cell: ({ row }) => {
        const isDefaultGroup = row.original.groupId === DEFAULT_GROUP_ID;

        /** Default group cannot be deleted */
        if (isDefaultGroup) return null;

        return (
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
        );
      },
    },
  ];
}
