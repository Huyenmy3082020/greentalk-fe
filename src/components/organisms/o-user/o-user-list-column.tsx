import { Circle, SquarePenIcon, X } from "lucide-react";
import { Link } from "react-router";

import type { User } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { ROUTES } from "@/lib/configs";
import { TABLE_CONFIG } from "@/lib/configs/table";
import { serializeUrl } from "@/lib/search-params";

interface GetUserTableColumnProps {
  t: TFunction;
}

export function getUserTableColumns({ t }: GetUserTableColumnProps): ColumnDef<User>[] {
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
      accessorKey: "userId",
      size: 120,
      minSize: 120,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("userId")} />,
      enableColumnFilter: false,
      enableHiding: false,
    },

    {
      accessorKey: "userName",
      size: 260,
      minSize: 260,
      meta: {
        label: "user:userName",
        variant: "text",
      },
      header: ({ column }) => <ATableColumnHeader column={column} label={t("userName")} />,
      cell: ({ row }) => {
        const { userName, userId } = row.original;

        return (
          <div className="flex items-center justify-between">
            <span>{userName ?? TABLE_CONFIG.cellEmpty}</span>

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
      enableColumnFilter: true,
      enableHiding: false,
    },

    {
      accessorKey: "mailAddress",
      size: 260,
      minSize: 260,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("mailAddress")} />,
      cell: ({ row }) => row.original.mailAddress ?? TABLE_CONFIG.cellEmpty,
      enableColumnFilter: false,
      enableHiding: false,
    },

    {
      accessorKey: "alertPopup",
      size: 140,
      minSize: 140,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("alertPopup")} />,
      cell: ({ row }) => {
        const enabled = row.original.alertPopup;

        return (
          <div className="flex">
            {enabled ? (
              <Circle className="size-4 text-primary" />
            ) : (
              <X className="size-4 text-muted-foreground" />
            )}
          </div>
        );
      },
      enableColumnFilter: false,
      enableHiding: false,
    },
  ];
}
