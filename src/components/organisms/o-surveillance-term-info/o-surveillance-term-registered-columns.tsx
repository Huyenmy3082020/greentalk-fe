import { Trash2Icon } from "lucide-react";

import type { SurveillanceTerm } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { EMPTY_DATA } from "@/lib/constants";

export const getOSurveillanceTermRegisteredColumns = (
  t: TFunction,
): ColumnDef<SurveillanceTerm>[] => {
  return [
    {
      id: "select",
      header: () => null,
      cell: () => {
        return <input type="radio" className="size-4 cursor-pointer accent-primary" />;
      },
      enableSorting: false,
      enableHiding: false,
      maxSize: 56,
    },
    {
      id: "type",
      accessorKey: "type",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.type")} />,
      enableColumnFilter: false,
      enableHiding: false,
      cell: () => EMPTY_DATA,
    },
    {
      id: "level1",
      accessorKey: "upperAlertValue",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.period")} />,
      enableColumnFilter: false,
      enableHiding: false,
      cell: () => EMPTY_DATA,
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
              onClick={(event) => {
                event.stopPropagation();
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
