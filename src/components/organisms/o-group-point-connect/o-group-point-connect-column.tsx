import { Minus, Plus } from "lucide-react";

import type { GroupPointResponse } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";
type TableMode = "register" | "select";
interface GetPointConnectColumnsProps {
  t: TFunction;
  mode: TableMode;
  onAction: (row: GroupPointResponse) => void;
}

export function getPointConnectColumns({
  t,
  mode,
  onAction,
}: GetPointConnectColumnsProps): ColumnDef<GroupPointResponse>[] {
  const isRegister = mode === "register";

  return [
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
      accessorKey: "dataType",
      minSize: 180,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("groupConnect.table.dataType")} />
      ),
      cell: ({ row }) => <Body2>{row.original.pointType || EMPTY_DATA}</Body2>,
    },

    {
      accessorKey: "unit",
      minSize: 120,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("groupConnect.table.unit")} />
      ),
      cell: ({ row }) => <Body2>{row.original.pointUnit || EMPTY_DATA}</Body2>,
    },

    {
      id: "action",
      header: () => null,
      enableSorting: false,
      enableHiding: false,
      maxSize: 56,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <AButton
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.stopPropagation();
              onAction(row.original);
            }}
          >
            {isRegister ? (
              <Minus className="size-5 text-red-500" />
            ) : (
              <Plus className="size-5 text-green-500" />
            )}
          </AButton>
        </div>
      ),
    },
  ];
}
