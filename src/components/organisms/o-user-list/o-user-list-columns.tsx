import { Circle, SquarePenIcon, Trash2Icon, X } from "lucide-react";
import { Link } from "react-router";

import type { User } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader, type ATableRowsAction } from "@/components/atoms/a-table";
import { ROUTES, serializeUrl, TABLE_CONFIG } from "@/lib/configs";

interface GetOUserListColumnProps {
  t: TFunction;
  setRowsAction: (rowsAction: ATableRowsAction<User>) => void;
}

export function getOUserListColumns({
  t,
  setRowsAction,
}: GetOUserListColumnProps): ColumnDef<User>[] {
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
          className="size-5 bg-white"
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
      accessorKey: "userId",
      size: 120,
      minSize: 120,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("fields.userId")} />,
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const { userId } = row.original;

        return (
          <div className="flex items-center justify-between">
            <span>{userId ?? TABLE_CONFIG.cellEmpty}</span>

            <Link
              to={serializeUrl(ROUTES.DASHBOARD.UTILITY.USER_EDIT, {
                uid: String(userId),
              })}
            >
              <SquarePenIcon className="size-5 text-primary" />
            </Link>
          </div>
        );
      },
    },

    {
      accessorKey: "userName",
      size: 260,
      minSize: 260,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("userName")} />,
      enableColumnFilter: true,
      enableHiding: false,
    },

    {
      accessorKey: "userMailAddress",
      size: 260,
      minSize: 260,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("mailAddress")} />,
      cell: ({ row }) => row.original.userMailAddress ?? TABLE_CONFIG.cellEmpty,
      enableSorting: true,
      enableColumnFilter: false,
      enableHiding: false,
    },
    {
      accessorKey: "userPopupEffective",
      size: 140,
      minSize: 140,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("alertPopup")} />,
      cell: ({ row }) => {
        const enabled = row.original.userPopupEffective === "1";

        return (
          <div className="flex">
            {enabled ? <Circle className="size-4" /> : <X className="size-4" />}
          </div>
        );
      },
      enableColumnFilter: false,
      enableHiding: false,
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
