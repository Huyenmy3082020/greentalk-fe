import type { CyclePatternTime } from "@/types";
import type { ColumnDef, Row } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButtonDeleteRow } from "@/components/atoms/a-button/a-button-delete-row";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader } from "@/components/atoms/a-table";

interface Props {
  t: TFunction;
  onDeleteRows: (rows: Row<CyclePatternTime>[]) => void;
}

export const getOCyclePatternEditColumns = ({
  t,
  onDeleteRows,
}: Props): ColumnDef<CyclePatternTime>[] => {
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
          disabled={table.getRowModel().rows.length === 0}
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
      id: "cycleSurveillanceOrder",
      accessorKey: "cycleSurveillanceOrder",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("table.columns.order")} />
      ),
      cell: ({ cell }) => cell.getValue<number>(),
      enableColumnFilter: false,
      enableHiding: false,
      maxSize: 120,
    },
    {
      id: "cycleSurveillanceTime",
      accessorKey: "cycleSurveillanceTime",
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("table.columns.monitoringTime")} />
      ),
      cell: ({ cell }) => t("unit.minuteWithValue", { value: cell.getValue<number>() }),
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
      cell: ({ row, table }) => {
        return (
          <AButtonDeleteRow
            onDelete={() => {
              onDeleteRows([row]);
              table.toggleAllRowsSelected(false);
            }}
          />
        );
      },
    },
  ];
};
