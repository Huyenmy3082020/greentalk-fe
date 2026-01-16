import { Trash2Icon } from "lucide-react";

import type { CyclePattern } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader } from "@/components/atoms/a-table";

interface Props {
  t: TFunction;
}

export const getOCyclePatternEditColumns = ({ t }: Props): ColumnDef<CyclePattern>[] => {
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
      id: "order",
      accessorKey: "order",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("table.columns.order")} />
      ),
      cell: ({ cell }) => <div className="text-center">{cell.getValue<number>()}</div>,
      enableColumnFilter: false,
      enableHiding: false,
      maxSize: 120,
    },
    {
      id: "monitoringTimeMinutes",
      accessorKey: "monitoringTimeMinutes",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("table.columns.monitoringTime")} />
      ),
      cell: ({ cell }) => (
        <div className="text-center">
          {t("unit.minuteWithValue", { value: cell.getValue<number>() })}
        </div>
      ),
      enableColumnFilter: false,
      enableHiding: false,
      maxSize: 240,
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: () => null,
      enableColumnFilter: false,
      enableHiding: false,
      maxSize: 64,
      cell: () => {
        return (
          <div className="flex items-center justify-end">
            <AButton
              variant="ghost"
              size="icon-sm"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              <Trash2Icon className="size-5 text-red-500" />
            </AButton>
          </div>
        );
      },
    },
  ];
};
