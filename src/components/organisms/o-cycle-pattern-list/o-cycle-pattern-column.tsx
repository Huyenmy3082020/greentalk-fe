import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";

import type { CyclePattern } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ATableColumnHeader, type ATableRowAction } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { ROUTES } from "@/lib/configs";
import { TABLE_CONFIG } from "@/lib/configs/table";
import { serializeUrl } from "@/lib/search-params";

interface GetCyclePatternTableColumnProps {
  t: TFunction;
  setRowsAction: (rowsAction: ATableRowAction<CyclePattern>) => void;
  isAdmin: boolean;
}
export function getCyclePatternTableColumn({
  t,
  setRowsAction,
  isAdmin,
}: GetCyclePatternTableColumnProps): ColumnDef<CyclePattern>[] {
  const columns: ColumnDef<CyclePattern>[] = [
    {
      id: "cyclePatternId",
      accessorKey: "cyclePatternId",
      maxSize: 60,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("cyclePatternId")} />,
      cell: ({ row }) => {
        const { cyclePatternId } = row.original;
        if (!cyclePatternId) return TABLE_CONFIG.cellEmpty;
        return <Body2 className="truncate">{cyclePatternId}</Body2>;
      },
      enableColumnFilter: true,
      enableHiding: false,
    },
    {
      id: "cyclePatternName",
      accessorKey: "cyclePatternName",
      maxSize: 140,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("cyclePatternName")} />,
      cell: ({ row }) => {
        const { cyclePatternId, cyclePatternName } = row.original;
        return (
          <div className="flex justify-between items-center gap-2">
            <Body2 className="truncate">{cyclePatternName}</Body2>
            <Link
              to={serializeUrl(ROUTES.DASHBOARD.UTILITY.CYCLE_PATTERN_EDIT, {
                cid: String(cyclePatternId),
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
      id: "note",
      accessorKey: "note",
      minSize: 320,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("note")} />,
      cell: ({ row }) => {
        const notes = row.original.note;
        if (!notes) return TABLE_CONFIG.cellEmpty;
        return <Body2 className="truncate">{notes}</Body2>;
      },
      enableColumnFilter: true,
      enableHiding: false,
    },
  ];

  if (isAdmin) {
    columns.push({
      id: "actions",
      header: () => null,
      enableColumnFilter: false,
      enableHiding: false,
      maxSize: 4,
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
    });
  }

  return columns;
}
