import React from "react";
import { useTranslation } from "react-i18next";

import { OAnalogEditModal } from "./modals";
import { getOAnalogSettingTableColumn } from "./o-analog-setting-column";

import type { AnalogFormData } from "./o-surveillance-info-setting-schema";
import type { AnalogRow } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton, AButtonDeleteRows } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";
import { notification } from "@/lib/notification";
import {
  isAnalogRow,
  useSurveillanceInfoSettingStore,
} from "@/stores/surveillance-info-setting.store";

export const OAnalogSettingTable = ({ valueUnit }: { valueUnit?: string }) => {
  const { t } = useTranslation(["surveillance-info-setting", "common"]);
  const rows = useSurveillanceInfoSettingStore((s) =>
    s.activeTab === "work" ? s.workRows : s.unworkRows,
  );
  const removeRows = useSurveillanceInfoSettingStore((s) => s.removeRows);
  const updateRow = useSurveillanceInfoSettingStore((s) => s.updateRow);

  const analogRows = rows.filter(isAnalogRow).sort((a, b) => {
    const timeA = Number(a.startHour) * 60 + Number(a.startMinute);
    const timeB = Number(b.startHour) * 60 + Number(b.startMinute);
    return timeA - timeB;
  });

  const [editModalOpen, setEditModalOpen] = React.useState(false);
  const [editingRow, setEditingRow] = React.useState<AnalogRow | null>(null);

  /**
   * Description: Wraps removeRows to check disabled field before deletion.
   * @param {string[]} ids - Row IDs to remove
   */
  const safeRemoveRows = React.useCallback(
    (ids: string[]) => {
      const disabledRows = analogRows.filter((row) => ids.includes(row.id) && row.disabled?.trim());
      const removableIds = ids.filter((id) => !disabledRows.some((row) => row.id === id));

      if (disabledRows.length > 0) {
        const details = disabledRows.map(
          (row) =>
            `${t("time.start")} ${row.startHour}:${row.startMinute} ~ ${t("time.end")} ${row.endHour}:${row.endMinute}`,
        );
        notification.error(t("validation.controlExistsCannotDelete"), {
          description: details.join("\n"),
        });
      }
      // removeRows(ids);
      if (removableIds.length > 0) {
        removeRows(removableIds);
      }
    },
    [analogRows, removeRows, t],
  );

  const columns = React.useMemo<ColumnDef<AnalogRow>[]>(
    () => getOAnalogSettingTableColumn({ t, removeRows: safeRemoveRows }),
    [t, safeRemoveRows],
  );

  const { table } = useTable<AnalogRow>({
    data: analogRows,
    columns,
    pageCount: 1,
    getRowId: (row) => row.id,
    shallow: false,
    clearOnDefault: true,
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedIds = selectedRows.map((r) => r.original.id);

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
   * @param {AnalogFormData} data - The form data from the modal
   */
  const handleSave = (data: AnalogFormData) => {
    if (editingRow) {
      updateRow(editingRow.id, data as unknown as Partial<AnalogRow>);
    }
  };

  return (
    <div className="flex flex-col">
      <ATable
        classNames={{ container: "max-h-[400px] overflow-y-auto" }}
        table={table}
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
        <OAnalogEditModal
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
          defaultValues={editingRow}
          onSave={handleSave}
          valueUnit={valueUnit}
        />
      )}
    </div>
  );
};
