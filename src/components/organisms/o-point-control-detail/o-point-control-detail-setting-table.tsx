import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { OPointControlDetailConfirm } from "./o-point-control-detail-confirm-priority";
import { getControlSettingColumn } from "./o-point-control-detail-setting-column";

import type { ControlSettingRow, ISelectPointControlSetting } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { H6 } from "@/components/atoms/a-typography";
import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog/m-confirm-delete-dialog";
import { useTable } from "@/hooks/use-table";
import { notification } from "@/lib/notification";
import { cn } from "@/lib/utils";

/** Surveillance types that cannot be deleted (Schedule=3, Cycle=4) */
const NON_DELETABLE_SURVEILLANCE_TYPES = [3, 4] as const;

interface OPointControlDetailSettingTableProps {
  data: ControlSettingRow[];
  onDelete?: (periodGroupId: number) => Promise<unknown> | void;
  onBulkDelete?: (periodGroupIds: number[]) => Promise<unknown> | void;
  onConfirmPriority?: ({
    controlPointId,
    periodGroupIds,
  }: {
    controlPointId: number;
    periodGroupIds: number[];
  }) => void;
  isDeleting?: boolean;
  isConfirmingPriority?: boolean;
  selectPointControlSetting: ISelectPointControlSetting;
  setSelectPointControlSetting: React.Dispatch<React.SetStateAction<ISelectPointControlSetting>>;
  pointId: number;
  isLoading: boolean;
}

/**
 * Description: Section 3 — Control Settings List table (制御設定一覧).
 * Manages local ordering state for row reordering via up/down arrows.
 * @param {OPointControlDetailSettingTableProps} props - Component props containing table data and action callbacks.
 * @returns {JSX.Element} - The rendered control settings list table.
 */
export const OPointControlDetailSettingTable = ({
  data,
  onDelete,
  onBulkDelete,
  onConfirmPriority,
  isDeleting = false,
  selectPointControlSetting,
  setSelectPointControlSetting,
  pointId,
  isLoading,
}: OPointControlDetailSettingTableProps) => {
  const { t } = useTranslation("control-detail");

  const [orderedData, setOrderedData] = React.useState<ControlSettingRow[]>(data);

  const [deleteDialogProps, setDeleteDialogProps] = React.useState<{
    open: boolean;
    rowId?: number;
  }>({
    open: false,
  });

  React.useEffect(() => {
    setOrderedData(data);
  }, [data]);

  /**
   * Description: Swap a row with the one above it.
   * @param {ControlSettingRow} row - The row to move up.
   */
  const handleMoveUp = (row: ControlSettingRow) => {
    setOrderedData((prev) => {
      const index = prev.findIndex(
        (r) =>
          r.controlPointIdBase === row.controlPointIdBase &&
          r.surveillanceType === row.surveillanceType &&
          r.periodGroupId === row.periodGroupId,
      );
      if (index <= 0) return prev;
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  };

  /**
   * Description: Swap a row with the one below it.
   * @param {ControlSettingRow} row - The row to move down.
   */
  const handleMoveDown = (row: ControlSettingRow) => {
    setOrderedData((prev) => {
      const index = prev.findIndex(
        (r) =>
          r.controlPointIdBase === row.controlPointIdBase &&
          r.surveillanceType === row.surveillanceType &&
          r.periodGroupId === row.periodGroupId,
      );
      if (index < 0 || index >= prev.length - 1) return prev;
      const next = [...prev];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next;
    });
  };

  const columns = React.useMemo<ColumnDef<ControlSettingRow>[]>(
    () =>
      getControlSettingColumn({
        t,
        totalRows: orderedData.length,
        isSelected: (row) =>
          row.controlPointIdBase === selectPointControlSetting.controlPointIdBase &&
          row.surveillanceType === selectPointControlSetting.surveillanceType &&
          Number(row.periodGroupId) === selectPointControlSetting.periodGroupId,
        onSelect: (row) =>
          setSelectPointControlSetting({
            controlPointId: row.controlPointId,
            controlPointIdBase: row.controlPointIdBase,
            surveillanceType: row.surveillanceType,
            periodGroupId: Number(row.periodGroupId),
          }),
        onMoveUp: handleMoveUp,
        onMoveDown: handleMoveDown,
        onDelete: (row) => {
          if (
            NON_DELETABLE_SURVEILLANCE_TYPES.includes(
              row.surveillanceType as (typeof NON_DELETABLE_SURVEILLANCE_TYPES)[number],
            )
          ) {
            notification.warning(t("settingList.cannotDeleteSurveillanceType"));
            return;
          }
          setDeleteDialogProps({ open: true, rowId: Number(row.periodGroupId) });
        },
      }),

    [
      t,
      selectPointControlSetting.controlPointIdBase,
      selectPointControlSetting.surveillanceType,
      selectPointControlSetting.periodGroupId,
      orderedData.length,
      setSelectPointControlSetting,
    ],
  );

  const { table } = useTable<ControlSettingRow>({
    data: orderedData,
    columns,
    pageCount: 1,
    getRowId: (row) => `${row.controlPointIdBase}-${row.surveillanceType}-${row.periodGroupId}`,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 40,
      maxSize: 800,
    },
  });

  const handleBulkDeleteClick = () => {
    if (!orderedData.length) return;

    setDeleteDialogProps({ open: true, rowId: undefined });
  };

  const handleConfirmDelete = async () => {
    try {
      if (deleteDialogProps.rowId !== undefined) {
        await onDelete?.(deleteDialogProps.rowId);
      } else {
        const periodGroupIds = orderedData.map((row) => Number(row.periodGroupId));
        await onBulkDelete?.(periodGroupIds);
      }
    } finally {
      setDeleteDialogProps({ open: false, rowId: undefined });
    }
  };
  const [openConfirm, setOpenConfirm] = useState(false);
  /**
   * Description: Builds the priority payload from current row order and submits it via the mutation callback.
   * @returns {void}
   */
  const handleConfirmPriority = () => {
    const periodGroupIds = orderedData.map((row) => Number(row.periodGroupId));
    onConfirmPriority?.({
      controlPointId: pointId,
      periodGroupIds,
    });
    setOpenConfirm(false);
  };

  const handleConfirmPriorityDialog = () => {
    setOpenConfirm(true);
  };

  return (
    <div className="flex flex-col gap-2 h-100">
      <div className="flex items-center justify-between">
        <H6 className="text-slate-900">{t("settingList.title")}</H6>
        <div className="flex items-center gap-2">
          <AButton
            variant="outline"
            size="sm"
            className={cn(
              "flex-1 gap-2 text-red-500 border-red-500",
              "hover:text-white hover:bg-red-500",
            )}
            onClick={handleBulkDeleteClick}
            disabled={orderedData.length === 0 || isDeleting}
          >
            {t("settingList.bulkDelete")}
          </AButton>
          <AButton
            size="sm"
            onClick={handleConfirmPriorityDialog}
            disabled={orderedData.length === 0 || isDeleting}
          >
            {t("settingList.confirmPriority")}
          </AButton>
        </div>
      </div>
      <ATable
        table={table}
        withPagination={false}
        isLoading={isLoading}
        noDataText={t("table.noResults")}
      />
      <div />
      <MConfirmDeleteDialog
        open={deleteDialogProps.open}
        onOpenChange={(open) => !isDeleting && setDeleteDialogProps((prev) => ({ ...prev, open }))}
        onDelete={handleConfirmDelete}
        isLoading={isDeleting}
      />

      <OPointControlDetailConfirm
        open={openConfirm}
        onOpenChange={setOpenConfirm}
        onConfirm={handleConfirmPriority}
        t={t}
      />
    </div>
  );
};
