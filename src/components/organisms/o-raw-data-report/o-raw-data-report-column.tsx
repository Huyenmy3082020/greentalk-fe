import type { RawDataReportListPage } from "@/types/raw-report.type";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader } from "@/components/atoms/a-table";

interface Props {
  t: TFunction;
}

export const getORawDataReportTableColumn = ({ t }: Props): ColumnDef<RawDataReportListPage>[] => {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <ACheckbox
          // checked={
          //   table.getIsAllPageRowsSelected() ||
          //   (table.getIsSomePageRowsSelected() && "indeterminate")
          // }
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
      id: "pointName",
      accessorKey: "pointName",
      minSize: 270,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointName")} />,
      enableColumnFilter: true,
      enableHiding: false,
    },
    {
      id: "group1",
      accessorKey: "group1",
      minSize: 270,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.groupOne")} />,
      enableColumnFilter: true,
      enableHiding: false,
    },
    {
      id: "group2",
      accessorKey: "group2",
      minSize: 270,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.groupTwo")} />,
      enableColumnFilter: true,
      enableHiding: false,
    },
  ];
};
