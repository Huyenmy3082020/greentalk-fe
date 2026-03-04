import { MinusIcon, PlusIcon } from "lucide-react";

import type { DemandPointSelect } from "@/types";
import type { ColumnDef, Row } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { TABLE_CONFIG } from "@/lib/configs";
import { formatDateTime } from "@/lib/helpers";

interface Props {
  t: TFunction;
  mode?: "Add" | "Delete";
  onActionRow?: (row: Row<DemandPointSelect>) => void;
}
export const getPointSelectPopupColumns = ({
  t,
  mode,
  onActionRow,
}: Props): ColumnDef<DemandPointSelect>[] => {
  return [
    {
      id: "pointId",
      accessorKey: "pointId",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointId")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => (
        <div className="w-10">{cell.getValue<DemandPointSelect["pointId"]>()}</div>
      ),
      maxSize: 100,
    },
    {
      id: "pointName",
      accessorKey: "pointName",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointName")} />,
      cell: ({ cell }) => {
        const pointName = cell.getValue<DemandPointSelect["pointName"]>();
        return (
          <div className="flex justify-between">
            <span className="max-w-28 truncate" title={pointName}>
              {pointName}
            </span>
          </div>
        );
      },
      enableColumnFilter: true,
      enableHiding: false,
      maxSize: 350,
    },
    {
      id: "unitName",
      accessorKey: "unitName",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("unitName")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => cell.getValue<DemandPointSelect["unitName"]>() ?? TABLE_CONFIG.cellEmpty,
      maxSize: 120,
    },
    {
      id: "date",
      accessorKey: "date",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("date")} />,
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ cell }) => {
        const date = cell.getValue<DemandPointSelect["date"]>();
        return date ? formatDateTime(date, "DISPLAY") : TABLE_CONFIG.cellEmpty;
      },
      maxSize: 120,
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: () => null,
      enableColumnFilter: false,
      enableHiding: false,
      maxSize: 64,
      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-end">
            {mode === "Add" && (
              <AButton
                variant="ghost"
                size="icon-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onActionRow?.(row);
                }}
              >
                <PlusIcon className="text-primary" />
              </AButton>
            )}
            {mode === "Delete" && (
              <AButton
                variant="ghost"
                size="icon-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onActionRow?.(row);
                }}
              >
                <MinusIcon className="text-red-500" />
              </AButton>
            )}
          </div>
        );
      },
    },
  ];
};
