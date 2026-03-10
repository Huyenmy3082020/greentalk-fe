import { Minus } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { getControlSettingColumn } from "./o-point-control-detail-setting-column";

import type { ControlSettingRow } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { H6 } from "@/components/atoms/a-typography";
import { Button } from "@/components/ui/button";
import { useTable } from "@/hooks/use-table";

interface OPointControlDetailSettingTableProps {
  data: ControlSettingRow[];
  onDelete?: (settingId: string) => void;
  onBulkDelete?: (settingIds: string[]) => void;
  onConfirmPriority?: (settingIds: string[]) => void;
  isBulkDeleting?: boolean;
  isConfirmingPriority?: boolean;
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
  isBulkDeleting = false,
  isConfirmingPriority = false,
}: OPointControlDetailSettingTableProps) => {
  const { t } = useTranslation("control-detail");
  const [selectedId, setSelectedId] = React.useState<string>(data[0]?.controlPointId ?? "");
  const [orderedData, setOrderedData] = React.useState<ControlSettingRow[]>(data);

  React.useEffect(() => {
    setOrderedData(data);
  }, [data]);

  /**
   * Description: Swap a row with the one above it.
   * @param {ControlSettingRow} row - The row to move up.
   */
  const handleMoveUp = (row: ControlSettingRow) => {
    setOrderedData((prev) => {
      const index = prev.findIndex((r) => r.controlPointId === row.controlPointId);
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
      const index = prev.findIndex((r) => r.controlPointId === row.controlPointId);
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
        selectedId,
        onSelect: (row) => setSelectedId(row.controlPointId),
        onEdit: () => {},
        onMoveUp: handleMoveUp,
        onMoveDown: handleMoveDown,
        onDelete: (row) => onDelete?.(row.controlPointId),
      }),

    [t, selectedId, onDelete, orderedData.length],
  );

  const { table } = useTable<ControlSettingRow>({
    data: orderedData,
    columns,
    pageCount: 1,
    getRowId: (row) => row.controlPointId,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 40,
      maxSize: 800,
    },
  });

  const handleBulkDelete = () => {
    if (!selectedId) return;
    onBulkDelete?.([selectedId]);
  };

  /**
   * Description: Builds the priority payload from current row order and submits it via the mutation callback.
   * @returns {void}
   */
  const handleConfirmPriority = () => {
    const payload = orderedData.map((row, index) => ({
      settingId: row.controlPointId,
      monitorType: row.surveillanceType,
      monitorName: row.surveillanceName,
      newPriority: index + 1,
    }));

    console.log("===== 制御設定 優先度確定 =====");
    console.log("Payload to submit:", JSON.stringify(payload, null, 2));
    console.table(payload);

    const settingIds = orderedData.map((row) => row.controlPointId);
    onConfirmPriority?.(settingIds);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <H6 className="text-slate-900">{t("settingList.title")}</H6>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="border-red-500 text-red-500 hover:bg-red-50 hover:text-red-600"
            onClick={handleBulkDelete}
            disabled={!selectedId || isBulkDeleting}
          >
            <Minus /> {t("settingList.bulkDelete")}
          </Button>
          <Button size="sm" onClick={handleConfirmPriority} disabled={isConfirmingPriority}>
            {t("settingList.confirmPriority")}
          </Button>
        </div>
      </div>

      <ATable table={table} withPagination={false} />
    </div>
  );
};
