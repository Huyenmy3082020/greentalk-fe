import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { OGraphicDeleteDialog } from "./o-graphic-delete-dialog";
import { getOGraphicListTableColumn } from "./o-graphic-list-column";
import { OGraphicListToobarAction } from "./o-graphic-list-toolbar-actions";

import type { ColumnDef } from "@tanstack/react-table";

import { ATable, type ATableRowAction } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";
import { ROUTES } from "@/lib/configs";
import { type GraphicListQuery, type GraphicObjectList } from "@/types";

type OPointListTableProps = {
  data: GraphicObjectList[];
  isLoading: boolean;
  filter: GraphicListQuery;
  setFilter: (filter: GraphicListQuery) => void;
};

export const OGraphicListTable = ({ isLoading, data, filter, setFilter }: OPointListTableProps) => {
  const { t } = useTranslation("graphic");
  const navigate = useNavigate();
  const [rowsAction, setRowsAction] = React.useState<ATableRowAction<GraphicObjectList> | null>(
    null,
  );
  const columns = React.useMemo<ColumnDef<GraphicObjectList>[]>(
    () => getOGraphicListTableColumn({ t, setRowsAction }),
    [t],
  );
  const { table } = useTable<GraphicObjectList>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.graphicId),
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 80,
      maxSize: 800,
    },
  });

  const handleOnClickTemplate = () => {
    navigate(ROUTES.DASHBOARD.GRAPHIC.TEMPLATE_LIST);
  };

  const handleOnClickNewRegistration = () => {
    navigate(ROUTES.DASHBOARD.GRAPHIC.EDIT);
  };
  return (
    <>
      <ATable table={table} withPagination={false} isLoading={isLoading}>
        <OGraphicListToobarAction
          setFilter={setFilter}
          filter={filter}
          t={t}
          handleOnClickTemplate={handleOnClickTemplate}
          handleOnClickNewRegistration={handleOnClickNewRegistration}
        />
      </ATable>
      <OGraphicDeleteDialog
        open={rowsAction?.variant === "delete"}
        graphics={rowsAction?.rows.map((row) => row?.original) ?? []}
        onSuccess={() => table.toggleAllRowsSelected(false)}
        onOpenChange={() => setRowsAction(null)}
      />
    </>
  );
};
