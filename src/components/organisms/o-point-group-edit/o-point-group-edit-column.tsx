import type { GroupMasterResponse } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";

interface GetPointGroupColumnsProps {
  t: TFunction;
}

export const getOPointGroupColumns = ({
  t,
}: GetPointGroupColumnsProps): ColumnDef<GroupMasterResponse>[] => [
  /**
   * id
   */
  {
    id: "id",
    accessorKey: "id",
    header: ({ column }) => <ATableColumnHeader column={column} label={t("table.groupId")} />,
    cell: () => <Body2 className="text-left">-</Body2>,
    size: 60,
  },

  /**
   *id point
   */
  {
    id: "id",
    accessorKey: "id",
    header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointId")} />,
    enableColumnFilter: true,
    enableHiding: false,
    cell: ({ cell }) => (
      <div className="w-[80px]">{cell.getValue<GroupMasterResponse["id"]>()}</div>
    ),
    maxSize: 120,
  },

  /**
   * point name
   */
  {
    id: "name",
    accessorKey: "name",
    header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointName")} />,
    enableColumnFilter: true,
    enableHiding: false,
    cell: ({ cell }) => (
      <div className="w-[80px]">{cell.getValue<GroupMasterResponse["name"]>()}</div>
    ),
    maxSize: 120,
  },
];
