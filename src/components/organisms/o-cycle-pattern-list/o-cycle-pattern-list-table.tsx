import { PlusIcon } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { getCyclePatternTableColumn } from "./o-cycle-pattern-column";
import { OCyclePatternDeleteDialog } from "./o-cycle-pattern-delete-dialog";

import type { CyclePatternList } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable, ATableToolbar, ATableSkeleton } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { useCyclePatternList } from "@/services/hooks";

export const OCyclePatternListTable = () => {
  const { t } = useTranslation("cycle-pattern");

  const [openDelete, setOpenDelete] = React.useState(false);

  const { data = [], isLoading } = useCyclePatternList();

  const columns = React.useMemo<ColumnDef<CyclePatternList>[]>(
    () => getCyclePatternTableColumn({ t, onDelete: () => setOpenDelete(true) }),
    [t],
  );

  /**
   * Initialize table instance.
   */
  const { table } = useTable<CyclePatternList>({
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
  const selectedCyclePattern = table.getFilteredSelectedRowModel().rows.map((row) => row.original);

  if (isLoading) {
    return <ATableSkeleton columnCount={2} filterCount={0} withPagination={false} />;
  }
  const handleToggleDeleteDialog = (open: boolean) => {
    setOpenDelete(open);
  };
  return (
    <>
      <ATable table={table} withPagination={false}>
        <ATableToolbar table={table} className="flex items-center gap-2">
          <AButton iconLeft={<PlusIcon />}>{t("newRegistration")}</AButton>
        </ATableToolbar>
      </ATable>

      <OCyclePatternDeleteDialog
        open={openDelete}
        patterns={selectedCyclePattern}
        onSuccess={() => table.toggleAllRowsSelected(false)}
        onOpenChange={() => handleToggleDeleteDialog(false)}
      />
    </>
  );
};
