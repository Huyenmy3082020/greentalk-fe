import { Minus, Plus } from "lucide-react";

import type { PointTableRow } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
type TableMode = "register" | "select";
interface GetPointConnectColumnsProps {
  t: TFunction;
  mode: TableMode;
  onAction: (row: PointTableRow) => void;
}

export function getPointConnectColumns({
  t,
  mode,
  onAction,
}: GetPointConnectColumnsProps): ColumnDef<PointTableRow>[] {
  const isRegister = mode === "register";

  return [
    /* ===== Point ID ===== */
    {
      accessorKey: "pointId",
      minSize: 120,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointId")} />,
      cell: ({ row }) => <Body2>{row.original.pointId}</Body2>,
    },

    /* ===== Point Name ===== */
    {
      accessorKey: "pointName",
      minSize: 240,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointName")} />,
      cell: ({ row }) => <Body2>{row.original.pointName}</Body2>,
    },

    /* ===== Data Type ===== */
    {
      accessorKey: "dataType",
      minSize: 180,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.dataType")} />,
      cell: ({ row }) => <Body2>{row.original.dataType}</Body2>,
    },

    /* ===== Unit ===== */
    {
      accessorKey: "unit",
      minSize: 120,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.unit")} />,
      cell: ({ row }) => <Body2>{row.original.unit}</Body2>,
    },

    /* ===== Action (+ / -) ===== */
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
