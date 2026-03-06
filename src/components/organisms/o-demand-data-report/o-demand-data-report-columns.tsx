import type { DemandDataPoint } from "@/types/report.types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { Checkbox } from "@/components/ui/checkbox";

interface Props {
  t: TFunction;
  tAccount: TFunction;
}

/**
 * Generate column definitions for the demand data report table.
 * @param t - i18n translation function
 * @returns Array of column definitions
 */
export const getDemandDataReportColumns = ({
  t,
  tAccount,
}: Props): ColumnDef<DemandDataPoint>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
        className="size-5"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        className="size-5"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 56,
    maxSize: 56,
  },
  {
    id: "pointName",
    accessorKey: "pointName",
    header: ({ column }) => (
      <ATableColumnHeader column={column} label={tAccount("pointSelection.pointName")} />
    ),
    cell: ({ row }) => <Body2>{row.original.pointName}</Body2>,
    enableColumnFilter: true,
    enableHiding: false,
  },
  {
    id: "groupName1",
    accessorKey: "groupName1",
    header: ({ column }) => <ATableColumnHeader column={column} label={t("group1")} />,
    cell: ({ row }) => <Body2>{row.original.groupName1}</Body2>,
    enableColumnFilter: true,
    enableHiding: false,
  },
  {
    id: "groupName2",
    accessorKey: "groupName2",
    header: ({ column }) => <ATableColumnHeader column={column} label={t("group2")} />,
    cell: ({ row }) => <Body2>{row.original.groupName2}</Body2>,
    enableColumnFilter: true,
    enableHiding: false,
  },
];
