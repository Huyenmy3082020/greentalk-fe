import type { GroupPointResponse } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";
interface GetPointConnectColumnsProps {
  t: TFunction;
}

export function getPointConnectColumns({
  t,
}: GetPointConnectColumnsProps): ColumnDef<GroupPointResponse>[] {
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
          className="translate-y-0.5 size-5"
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
      accessorKey: "pointId",
      minSize: 120,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("groupConnect.table.id")} />
      ),
      cell: ({ row }) => <Body2>{row.original.pointId}</Body2>,
    },

    {
      accessorKey: "pointName",
      minSize: 240,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("groupConnect.table.name")} />
      ),
      cell: ({ row }) => <Body2>{row.original.pointName || EMPTY_DATA}</Body2>,
    },

    {
      accessorKey: "pointType",
      minSize: 180,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("groupConnect.table.dataType")} />
      ),
      cell: ({ row }) => <Body2>{row.original.pointType || EMPTY_DATA}</Body2>,
    },

    {
      accessorKey: "pointUnit",
      minSize: 120,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("groupConnect.table.unit")} />
      ),
      cell: ({ row }) => <Body2>{row.original.pointUnit || EMPTY_DATA}</Body2>,
    },
  ];
}
