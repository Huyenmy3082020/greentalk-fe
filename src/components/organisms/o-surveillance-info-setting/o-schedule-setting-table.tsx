import React from "react";
import { useTranslation } from "react-i18next";

import { OScheduleEditModal } from "./modals";
import {
  buildSchedulePatternOptions,
  DO_ACTION_OPTIONS,
  stripLeadingZeros,
} from "./o-cycle-setting-utils";
import { getOScheduleSettingTableColumn } from "./o-schedule-setting-column";

import type { ScheduleFormData } from "./o-surveillance-info-setting-schema";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton, AButtonDeleteRows } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";
import { EMPTY_DATA } from "@/lib/constants";
import { notification } from "@/lib/notification";
import {
  isScheduleRow,
  useSurveillanceInfoSettingStore,
} from "@/stores/surveillance-info-setting.store";
import { PointType, type ScheduleRow, type WordingSelectOption } from "@/types";

export const OScheduleSettingTable = ({
  pointType,
  valueUnit,
  cyclePatternList,
}: {
  pointType: string;
  valueUnit?: string;
  cyclePatternList: WordingSelectOption[];
}) => {
  const { t } = useTranslation(["surveillance-info-setting", "common", "account"]);
  const rows = useSurveillanceInfoSettingStore((s) =>
    s.activeTab === "work" ? s.workRows : s.unworkRows,
  );
  const removeRows = useSurveillanceInfoSettingStore((s) => s.removeRows);
  const updateRow = useSurveillanceInfoSettingStore((s) => s.updateRow);

  const scheduleRows = rows.filter(isScheduleRow).sort((a, b) => {
    const timeA = Number(a.startHour) * 60 + Number(a.startMinute);
    const timeB = Number(b.startHour) * 60 + Number(b.startMinute);
    return timeA - timeB;
  });

  const [editModalOpen, setEditModalOpen] = React.useState(false);
  const [editingRow, setEditingRow] = React.useState<ScheduleRow | null>(null);

  const patternSelectOptions = React.useMemo(
    () => buildSchedulePatternOptions(cyclePatternList),
    [cyclePatternList],
  );

  const actionOptions = React.useMemo(() => {
    if (pointType === PointType.DO) return DO_ACTION_OPTIONS;
    if (pointType === PointType.AO_ENUM) {
      return [{ label: EMPTY_DATA, value: EMPTY_DATA }, ...patternSelectOptions];
    }
    return [];
  }, [pointType, patternSelectOptions]);

  /**
   * Description: Wraps removeRows to check disabled field before deletion.
   * @param {string[]} ids - Row IDs to remove
   */
  const safeRemoveRows = React.useCallback(
    (ids: string[]) => {
      const hasDisabledRow = scheduleRows.some(
        (row) => ids.includes(row.id) && row.disabled?.trim(),
      );
      if (hasDisabledRow) {
        notification.error(t("validation.controlExistsCannotDelete"));
        return;
      }
      removeRows(ids);
    },
    [scheduleRows, removeRows, t],
  );

  const columns = React.useMemo<ColumnDef<ScheduleRow>[]>(
    () => getOScheduleSettingTableColumn({ t, removeRows: safeRemoveRows, pointType }),
    [t, safeRemoveRows, pointType],
  );

  const { table } = useTable<ScheduleRow>({
    data: scheduleRows,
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
    } else if (selectedRows.length > 1) {
      notification.warning(t("validation.multipleMonitoringSettingsSelected"));
    } else {
      notification.warning(t("validation.noMonitoringSettingsSelected"));
    }
  };

  /**
   * Description: Saves edited data back to the Zustand store.
   * @param {ScheduleFormData} data - The form data from the modal
   */
  const handleSave = (data: ScheduleFormData) => {
    if (editingRow) {
      const row = {
        ...editingRow,
        ...data,
      };

      if (pointType === PointType.AO) {
        row.inTimeAction = stripLeadingZeros(data.inTimeAction);
        row.endTimeAction = stripLeadingZeros(data.endTimeAction);
        row.continuousLimitTime = data.continuousLimitTime;
      }

      updateRow(editingRow.id, row as unknown as Partial<ScheduleRow>);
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
        <OScheduleEditModal
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
          defaultValues={editingRow}
          onSave={handleSave}
          valueUnit={valueUnit}
          pointType={pointType}
          actionOptions={actionOptions}
        />
      )}
    </div>
  );
};
