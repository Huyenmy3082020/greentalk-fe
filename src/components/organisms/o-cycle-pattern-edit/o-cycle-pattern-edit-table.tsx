import * as React from "react";
import { useTranslation } from "react-i18next";

import { getOCyclePatternEditColumns } from "./o-cycle-pattern-edit-columns";

import type { CyclePatternEditForm } from "./o-cycle-pattern-edit-schema";
import type { CyclePatternTime } from "@/types";
import type { ColumnDef, Row } from "@tanstack/react-table";
import type { UseFormReturn } from "react-hook-form";

import { AButton, AButtonDeleteRows } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { MSelectMinute } from "@/components/molecules/m-select-minute";
import { useTable } from "@/hooks/use-table";
import { cn } from "@/lib/utils";

interface Props {
  form: UseFormReturn<CyclePatternEditForm>;
}
export const OCyclePatternEditTable = ({ form }: Props) => {
  const { t } = useTranslation("cycle-pattern-edit");
  const { t: tCommon } = useTranslation("common");
  const watchCyclePatternTimes = form.watch("cycleSurveillanceTimes");

  const [minutes, setMinutes] = React.useState<string>("15");

  /**
   * Handle delete cycle pattern times.
   * @description
   * Get selected cycle pattern times.
   * Filter out selected cycle pattern times from watch cycle pattern times.
   */
  const handleDeleteRows = React.useCallback(
    (rows: Row<CyclePatternTime>[]) => {
      const selectedOrders = new Set(rows.map((row) => row.original?.cycleSurveillanceOrder));

      const newCyclePatternTimes = [];
      let newOrder = 1;

      for (const time of watchCyclePatternTimes) {
        if (!selectedOrders.has(time?.cycleSurveillanceOrder)) {
          newCyclePatternTimes.push({
            ...time,
            cycleSurveillanceOrder: newOrder++,
          });
        }
      }
      form.setValue("cycleSurveillanceTimes", newCyclePatternTimes);
    },
    [form, watchCyclePatternTimes],
  );

  /**
   * Handle add cycle pattern time.
   * @description
   * Add new cycle pattern time to watch cycle pattern times.
   * Set new cycle pattern time to form.
   */
  const handleAddRow = () => {
    const newCyclePatternTime = {
      cycleSurveillanceOrder: watchCyclePatternTimes.length + 1,
      cycleSurveillanceTime: Number(minutes),
    };
    form.setValue("cycleSurveillanceTimes", [...watchCyclePatternTimes, newCyclePatternTime]);
  };

  /**
   * Handle update cycle pattern time.
   * @description
   * Update selected cycle pattern times to watch cycle pattern times.
   * Set updated cycle pattern times to form.
   */
  const handleUpdateRows = () => {
    const selectedOrders = new Set(
      selectedRows.map((row) => row?.original?.cycleSurveillanceOrder),
    );

    const newCyclePatternTimes = watchCyclePatternTimes.map((time) =>
      selectedOrders.has(time?.cycleSurveillanceOrder)
        ? { ...time, cycleSurveillanceTime: Number(minutes) }
        : time,
    );

    form.setValue("cycleSurveillanceTimes", newCyclePatternTimes);
  };

  const columns = React.useMemo<ColumnDef<CyclePatternTime>[]>(
    () => getOCyclePatternEditColumns({ t, onDeleteRows: handleDeleteRows }),
    [t, handleDeleteRows],
  );

  const { table } = useTable<CyclePatternTime>({
    data: watchCyclePatternTimes,
    columns,
    pageCount: 1,
    getRowId: (row, index) => String(row.cycleSurveillanceOrder) || String(index),
    enablePagination: false,
    mode: "client",
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows;

  return (
    <div className="flex flex-col gap-4 @3xl:flex-row">
      <ATable
        table={table}
        noDataText={t("table.empty")}
        classNames={{
          wrapper: "gap-0 order-2 @3xl:order-1 col-span-1 @3xl:col-span-9",
          container: "[&_[data-slot=table-container]]:h-[264px]",
        }}
      />
      <div
        className={cn(
          "space-y-6 w-full @3xl:w-[clamp(240px,25%,240px)] order-1 @3xl:order-2 col-span-1 @3xl:col-span-3 shrink-0 transition-[width]",
        )}
      >
        <div className="flex-1 flex gap-1 items-center">
          <MSelectMinute
            id="monitoring-time"
            label={t("information.monitoringTime.label")}
            value={minutes}
            onChange={(value: string) => setMinutes(value)}
            className="w-full"
            minuteRange={[2, 60]}
          />
          <Body2>{tCommon("timeUnit.minute")}</Body2>
        </div>
        <div className="flex flex-row @3xl:flex-col gap-4">
          <AButton type="button" aria-label="Add" onClick={handleAddRow} className="flex-1">
            {t("actions.add")}
          </AButton>
          <AButton type="button" aria-label="Update" onClick={handleUpdateRows} className="flex-1">
            {t("actions.update")}
          </AButton>
          <AButtonDeleteRows
            onDelete={() => {
              handleDeleteRows(selectedRows);
              table.toggleAllRowsSelected(false);
            }}
            onClearSelectedRows={() => table.toggleAllRowsSelected(false)}
            selectedRows={selectedRows.length}
            classNames={{
              wrrapper: "flex-1 w-full",
            }}
            disabled={selectedRows.length === 0}
          />
        </div>
      </div>
    </div>
  );
};
