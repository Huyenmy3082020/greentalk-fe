import { PlusIcon } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { getCyclePatternTableColumn } from "./o-cycle-pattern-column";
import { OCyclePatternDeleteDialog } from "./o-cycle-pattern-delete-dialog";

import type { CyclePattern, CyclePatternRequest } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import {
  ATable,
  ATableToolbar,
  ATableSkeleton,
  type ATableRowAction,
} from "@/components/atoms/a-table";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { useTable } from "@/hooks";
interface OCyclePatternTableProps {
  data: CyclePattern[];
  isLoading: boolean;
  filter: CyclePatternRequest;
  setFilter: (filter: CyclePatternRequest) => void;
}
export const OCyclePatternListTable = ({
  data,
  isLoading,
  filter,
  setFilter,
}: OCyclePatternTableProps) => {
  const { t } = useTranslation("cycle-pattern");

  const [rowsAction, setRowsAction] = React.useState<ATableRowAction<CyclePattern> | null>(null);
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
    getRowId: (row) => row.cyclePatternId,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 80,
      maxSize: 800,
    },
  });
  // get row selected
  if (isLoading) {
    return <ATableSkeleton columnCount={2} filterCount={0} withPagination={false} />;
  }

  const handleFilter = (value: string) => {
    setFilter({
      ...filter,
      keyword: value,
    });
  };

  return (
    <>
      <ATable table={table} withPagination={false}>
        <div className="flex flex-1 flex-wrap items-center justify-between p-1">
          <MInputSearch
            placeholder={t("cyclePatternName")}
            value={filter.keyword}
            onSearch={(value) => handleFilter(value as string)}
            className="w-40 lg:w-56"
            maxLength={20}
          />
          <div className="flex items-center gap-2">
            <ATableToolbar table={table} className="flex items-center gap-2">
              <AButton iconLeft={<PlusIcon />}>{t("newRegistration")}</AButton>
            </ATableToolbar>
          </div>
        </div>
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
