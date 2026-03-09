import React from "react";
import { useTranslation } from "react-i18next";

import { OGraphicTemplateAction } from "./o-graphic-template-action";
import { getOGraphicTemplateColumn } from "./o-graphic-template-column";
import { OGraphicTemplateDeleteDialog } from "./o-graphic-template-delete-dialog";

import type { GraphicTemplate } from "@/types/graphic-template";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable, type ATableRowsAction } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";

type OGraphicTemplateListTableProps = {
  data: GraphicTemplate[];
  isLoading: boolean;
};
export const OGraphicTemplateListTable = ({ isLoading, data }: OGraphicTemplateListTableProps) => {
  const { t } = useTranslation("graphic-template");
  const [rowsAction, setRowsAction] = React.useState<ATableRowsAction<GraphicTemplate> | null>(
    null,
  );
  const columns = React.useMemo<ColumnDef<GraphicTemplate>[]>(
    () => getOGraphicTemplateColumn({ t, setRowsAction }),
    [t],
  );

  const { table } = useTable<GraphicTemplate>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.templateId),
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 80,
      maxSize: 800,
    },
  });

  return (
    <div>
      <ATable table={table} withPagination={false} isLoading={isLoading}>
        <OGraphicTemplateAction />
      </ATable>
      <OGraphicTemplateDeleteDialog
        open={rowsAction?.variant === "delete"}
        graphicsTemplate={rowsAction?.rows.map((row) => row?.original) ?? []}
        onSuccess={() => table.toggleAllRowsSelected(false)}
        onOpenChange={() => setRowsAction(null)}
      />
    </div>
  );
};
