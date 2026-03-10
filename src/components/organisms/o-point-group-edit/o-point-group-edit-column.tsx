import type { PointGroupTreeData } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";

interface GetPointGroupColumnsProps {
  t: TFunction;
}

export const getOPointGroupColumns = ({
  t,
}: GetPointGroupColumnsProps): ColumnDef<PointGroupTreeData>[] => [
  /**
   * id
   */
  {
    id: "groupId",
    accessorKey: "groupId",
    header: ({ column }) => <ATableColumnHeader column={column} label={t("table.groupId")} />,
    cell: ({ cell }) => (
      <Body2 className="text-left">
        {cell.getValue<PointGroupTreeData["groupId"]>() || EMPTY_DATA}
      </Body2>
    ),
    size: 120,
  },

  /**
   *id point
   */
  {
    id: "pointId",
    accessorKey: "pointId",
    header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointId")} />,
    enableColumnFilter: true,
    enableHiding: false,
    cell: ({ cell }) => (
      <div className="text-left">
        {cell.getValue<PointGroupTreeData["pointId"]>() || EMPTY_DATA}
      </div>
    ),
    size: 120,
  },

  /**
   * point name
   */
  {
    id: "name",
    accessorKey: "name",
    header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointNameEdit")} />,
    enableColumnFilter: true,
    enableHiding: false,
    cell: ({ cell }) => (
      <div className="w-[80px]">{cell.getValue<PointGroupTreeData["name"]>()}</div>
    ),
    size: 120,
  },
];
