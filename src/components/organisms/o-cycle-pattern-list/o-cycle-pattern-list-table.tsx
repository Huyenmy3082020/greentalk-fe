import React from "react";
import { useTranslation } from "react-i18next";

import { getCyclePatternTableColumn } from "./o-cycle-pattern-column";
import { OCyclePatternDeleteDialog } from "./o-cycle-pattern-delete-dialog";
import { OCyclePatternToolbarAction } from "./o-cycle-pattern-toolbar-action";

import type { CyclePattern, CyclePatternRequest } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { UseQueryStatesKeysMap, UseQueryStatesReturn } from "nuqs";

import { ATable, type ATableRowsAction } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
interface OCyclePatternTableProps {
  data: CyclePattern[];
  isLoading: boolean;
  filter: CyclePatternRequest;
  setFilter: UseQueryStatesReturn<UseQueryStatesKeysMap<CyclePatternRequest>>[1];
}
export const OCyclePatternListTable = ({
  data,
  isLoading,
  filter,
  setFilter,
}: OCyclePatternTableProps) => {
  const { t } = useTranslation("cycle-pattern");

  const [rowsAction, setRowsAction] = React.useState<ATableRowsAction<CyclePattern> | null>(null);
  const columns = React.useMemo<ColumnDef<CyclePattern>[]>(
    () => getCyclePatternTableColumn({ t, setRowsAction }),
    [t],
  );

  /**
   * Initialize table instance.
   */
  const { table } = useTable<CyclePattern>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.cyclePatternId),
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 80,
      maxSize: 800,
    },
  });

  return (
    <>
      <ATable
        table={table}
        withPagination={false}
        isLoading={isLoading}
        noDataText={t("noDataTable")}
      >
        <OCyclePatternToolbarAction table={table} filter={filter} setFilter={setFilter} />
      </ATable>

      <OCyclePatternDeleteDialog
        open={rowsAction?.variant === "delete"}
        patterns={rowsAction}
        onSuccess={() => table.toggleAllRowsSelected(false)}
        onOpenChange={() => setRowsAction(null)}
      />
    </>
  );
};
