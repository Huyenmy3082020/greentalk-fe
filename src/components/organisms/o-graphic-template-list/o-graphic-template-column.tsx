import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";

import type { GraphicTemplate } from "@/types/graphic-template";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ATableColumnHeader, type ATableRowsAction } from "@/components/atoms/a-table";
import { ROUTES, serializeUrl, TABLE_CONFIG } from "@/lib/configs";

interface Props {
  t: TFunction;
  setRowsAction: (rowsAction: ATableRowsAction<GraphicTemplate>) => void;
}

export const getOGraphicTemplateColumn = ({
  t,
  setRowsAction,
}: Props): ColumnDef<GraphicTemplate>[] => {
  return [
    {
      id: "templateId",
      accessorKey: "templateId",
      minSize: 270,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.templateId")} />,
      enableColumnFilter: true,
      enableHiding: false,
    },
    {
      id: "templateName",
      accessorKey: "templateName",
      minSize: 270,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("table.templateName")} />
      ),
      cell: ({ row }) => {
        const templateName = row?.original?.templateName;

        return (
          <div className="flex items-center justify-between">
            <span>{templateName ?? TABLE_CONFIG.cellEmpty}</span>

            <Link
              to={serializeUrl(ROUTES.DASHBOARD.GRAPHIC.TEMPLATE_EDIT, {
                grid: String(row.original.templateId),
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
      id: "updateTime",
      accessorKey: "updateTime",
      minSize: 270,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.updateTime")} />,
      enableColumnFilter: true,
      enableHiding: false,
    },
    {
      id: "actions",
      header: () => null,
      enableColumnFilter: false,
      enableHiding: false,
      maxSize: 40,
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
    },
  ];
};
