import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";

import type { PointGroupList } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader, type ATableRowAction } from "@/components/atoms/a-table";
import { ATree } from "@/components/atoms/a-tree";
import { Body2 } from "@/components/atoms/a-typography";
import { ROUTES } from "@/lib/configs";
import { TABLE_CONFIG } from "@/lib/configs/table";
import { serializeUrl } from "@/lib/search-params";

interface GetOPointGroupTableColumnProps {
  t: TFunction;
  setRowsAction: (rowsAction: ATableRowAction<PointGroupList>) => void;
}

export function getOPointGroupTableColumn({
  t,
  setRowsAction,
}: GetOPointGroupTableColumnProps): ColumnDef<PointGroupList>[] {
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
      minSize: 120,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("groupId")} />,
      cell: ({ row }) => <Body2>{row.original.groupId ?? TABLE_CONFIG.cellEmpty}</Body2>,
    },

    {
      accessorKey: "groupName",
      minSize: 260,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("groupName")} />,
      cell: ({ row }) => {
        const { groupId, groupName, children } = row.original;

        if (children && children.length > 0) {
          return (
            <ATree
              items={[
                {
                  id: groupId,
                  label: (
                    <div className="flex items-center gap-2">
                      <Body2>{groupName}</Body2>
                      <Link
                        to={serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_GROUP_EDIT, {
                          gid: groupId,
                        })}
                      >
                        <SquarePenIcon className="size-5 text-primary" />
                      </Link>
                    </div>
                  ),
                  children: children.map((child) => ({
                    id: child.groupId,
                    label: <Body2>{child.groupName}</Body2>,
                  })),
                },
              ]}
            />
          );
        }
      },
    },

    {
      accessorKey: "groupKind",
      minSize: 180,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("groupKind")} />,
      cell: ({ row }) => <Body2>{row.original.groupKind || TABLE_CONFIG.cellEmpty}</Body2>,
    },

    {
      accessorKey: "notes",
      minSize: 300,
      enableSorting: false,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("notes")} />,
      cell: ({ row }) => (
        <Body2 className="whitespace-pre-line">
          {row.original.notes || TABLE_CONFIG.cellEmpty}
        </Body2>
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
