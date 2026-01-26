import type { PointGroupPoint } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";

interface GetPointGroupColumnsProps {
  t: TFunction;
}

export const getOPointGroupColumns = ({
  t,
}: GetPointGroupColumnsProps): ColumnDef<PointGroupPoint>[] => [
  /**
   * id
   */
  {
    id: "groupId",
    accessorKey: "groupId",
    header: ({ column }) => <ATableColumnHeader column={column} label={t("table.groupId")} />,
    cell: ({ getValue }) => <Body2 className="text-center">{getValue<string>()}</Body2>,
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
      <div className="w-[80px]">{cell.getValue<PointGroupPoint["pointId"]>()}</div>
    ),
    maxSize: 120,
  },

  /**
   * point name
   */
  {
    id: "pointName",
    accessorKey: "pointName",
    header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointName")} />,
    enableColumnFilter: true,
    enableHiding: false,
    cell: ({ cell }) => (
      <div className="w-[80px]">{cell.getValue<PointGroupPoint["pointName"]>()}</div>
    ),
    maxSize: 120,
  },
];
