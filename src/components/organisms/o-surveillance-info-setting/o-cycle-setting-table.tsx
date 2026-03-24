import React from "react";
import { useTranslation } from "react-i18next";

import { OCycleEditModal } from "./modals";
import { getOCycleSettingTableColumn } from "./o-cycle-setting-column";

import type { CycleFormData } from "./o-surveillance-info-setting-schema";
import type { CycleRow, WordingSelectOption } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";
import {
  isCycleRow,
  useSurveillanceInfoSettingStore,
} from "@/stores/surveillance-info-setting.store";

interface OCycleSettingTableProps {
  /** Cycle pattern list from API wordingSelectCyclePatternList */
  cyclePatternList?: WordingSelectOption[];
}

export const OCycleSettingTable = ({ cyclePatternList = [] }: OCycleSettingTableProps) => {
  const { t } = useTranslation("surveillance-info-setting");
  const rows = useSurveillanceInfoSettingStore((s) => s.rows);
  const removeRows = useSurveillanceInfoSettingStore((s) => s.removeRows);
  const updateRow = useSurveillanceInfoSettingStore((s) => s.updateRow);

  const cycleRows = rows.filter(isCycleRow);

  const [editModalOpen, setEditModalOpen] = React.useState(false);
  const [editingRow, setEditingRow] = React.useState<CycleRow | null>(null);

  const columns = React.useMemo<ColumnDef<CycleRow>[]>(
    () => getOCycleSettingTableColumn({ t, removeRows }),
    [t, removeRows],
  );

  const { table } = useTable<CycleRow>({
    data: cycleRows,
    columns,
    pageCount: 1,
    getRowId: (row) => row.id,
    shallow: false,
    clearOnDefault: true,
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedIds = selectedRows.map((r) => r.original.id);

  /**
   * Description: Opens edit modal with the first selected row's data.
   */
  const handleEditClick = () => {
    if (selectedRows.length === 1) {
      setEditingRow(selectedRows[0].original);
      setEditModalOpen(true);
    }
  };

  /**
   * Description: Saves edited data back to the Zustand store.
   * @param {CycleFormData} data - The form data from the modal
   */
  const handleSave = (data: CycleFormData) => {
    if (editingRow) {
      updateRow(editingRow.id, data as unknown as Partial<CycleRow>);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <ATable table={table} withPagination={false} />

      {/* Table Footer */}
      <div className="p-4 flex justify-end gap-x-4 border-t border-slate-200 bg-white">
        <AButton
          variant="outline"
          className="text-red-500 border-red-200 hover:bg-red-50 min-w-[100px]"
          disabled={selectedIds.length === 0}
          onClick={() => {
            removeRows(selectedIds);
            table.resetRowSelection();
          }}
        >
          {t("button.delete", { count: selectedIds.length })}
        </AButton>
        <AButton
          className="bg-green-600 hover:bg-green-700 text-white min-w-[100px]"
          disabled={selectedIds.length !== 1}
          onClick={handleEditClick}
        >
          {t("button.edit")}
        </AButton>
      </div>

      {editingRow && (
        <OCycleEditModal
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
          defaultValues={editingRow}
          onSave={handleSave}
          cyclePatternList={cyclePatternList}
        />
      )}
    </div>
  );
};
