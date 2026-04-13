import React from "react";
import { useTranslation } from "react-i18next";

import { OCycleEditModal } from "./modals";
import { getOCycleSettingTableColumn } from "./o-cycle-setting-column";
import { buildSchedulePatternOptions, DO_ACTION_OPTIONS } from "./o-cycle-setting-utils";

import type { CycleFormData } from "./o-surveillance-info-setting-schema";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton, AButtonDeleteRows } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";
import { EMPTY_DATA } from "@/lib/constants";
import { notification } from "@/lib/notification";
import {
  isCycleRow,
  useSurveillanceInfoSettingStore,
} from "@/stores/surveillance-info-setting.store";
import { PointType, type CycleRow, type WordingSelectOption } from "@/types";

interface OCycleSettingTableProps {
  pointType?: string;
  cyclePatternList?: WordingSelectOption[];
  enumOptions?: WordingSelectOption[];
}

export const OCycleSettingTable = ({
  pointType = PointType.DO,
  cyclePatternList = [],
  enumOptions = [],
}: OCycleSettingTableProps) => {
  const { t } = useTranslation(["surveillance-info-setting", "common"]);
  const rows = useSurveillanceInfoSettingStore((s) =>
    s.activeTab === "work" ? s.workRows : s.unworkRows,
  );
  const removeRows = useSurveillanceInfoSettingStore((s) => s.removeRows);
  const updateRow = useSurveillanceInfoSettingStore((s) => s.updateRow);

  const cycleRows = React.useMemo(
    () =>
      rows.filter(isCycleRow).sort((a, b) => {
        const timeA = Number(a.startHour) * 60 + Number(a.startMinute);
        const timeB = Number(b.startHour) * 60 + Number(b.startMinute);
        return timeA - timeB;
      }),
    [rows],
  );

  const [editModalOpen, setEditModalOpen] = React.useState(false);
  const [editingRow, setEditingRow] = React.useState<CycleRow | null>(null);

  /**
   * Description: Wraps removeRows to check disabled field before deletion.
   * @param {string[]} ids - Row IDs to remove
   */
  const safeRemoveRows = React.useCallback(
    (ids: string[]) => {
      const hasDisabledRow = cycleRows.some((row) => ids.includes(row.id) && row.disabled?.trim());
      if (hasDisabledRow) {
        notification.error(t("validation.controlExistsCannotDelete"));
        return;
      }
      removeRows(ids);
    },
    [cycleRows, removeRows, t],
  );

  const columns = React.useMemo<ColumnDef<CycleRow>[]>(
    () => getOCycleSettingTableColumn({ t }),
    [t],
  );

  const { table } = useTable<CycleRow>({
    data: cycleRows,
    columns,
    pageCount: 1,
    getRowId: (row) => row.id,
    shallow: false,
    clearOnDefault: true,
    meta: {
      removeRows: safeRemoveRows,
    },
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedIds = selectedRows.map((r) => r.original.id);

  const patternSelectOptions = React.useMemo(
    () => buildSchedulePatternOptions(enumOptions),
    [enumOptions],
  );

  const actionOptions = React.useMemo(() => {
    if (pointType === PointType.DO) return DO_ACTION_OPTIONS;
    if (pointType === PointType.AO_ENUM) {
      return [{ label: EMPTY_DATA, value: EMPTY_DATA }, ...patternSelectOptions];
    }
    return [];
  }, [pointType, patternSelectOptions]);

  /**
   * Description: Opens edit modal with the first selected row's data.
   */
  const handleEditClick = () => {
    if (selectedRows.length === 1) {
      setEditingRow(selectedRows[0].original);
      setEditModalOpen(true);
    } else if (selectedRows.length > 1) {
      notification.warning(t("validation.multipleMonitoringSettingsSelected"));
    } else {
      notification.warning(t("validation.noMonitoringSettingsSelected"));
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
    <div className="flex flex-col">
      <ATable
        table={table}
        classNames={{ container: "max-h-[400px] overflow-y-auto" }}
        withPagination={false}
        noDataText={t("table.noResults")}
      />

      {/* Table Footer */}
      <div className="p-4 flex justify-end gap-x-4 bg-white">
        <AButtonDeleteRows
          selectedRows={selectedIds.length}
          disabled={selectedIds.length === 0}
          onDelete={() => {
            safeRemoveRows(selectedIds);
            table.resetRowSelection();
          }}
          onClearSelectedRows={() => table.resetRowSelection()}
        />
        <AButton
          className="bg-primary hover:bg-primary/80 text-white min-w-[100px]"
          // disabled={selectedIds.length !== 1}
          onClick={handleEditClick}
        >
          {t("common:button.change")}
        </AButton>
      </div>

      {editingRow && (
        <OCycleEditModal
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
          defaultValues={editingRow}
          onSave={handleSave}
          cyclePatternList={cyclePatternList}
          actionOptions={actionOptions}
          pointType={pointType}
          isSelectControl={pointType === PointType.AO_ENUM || pointType === PointType.DO}
        />
      )}
    </div>
  );
};
