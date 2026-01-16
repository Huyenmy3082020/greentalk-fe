import * as React from "react";
import { useTranslation } from "react-i18next";

import { getOCyclePatternEditColumns } from "./o-cycle-pattern-edit-columns";

import type { CyclePatternEditForm } from "./o-cycle-pattern-edit-schema";
import type { CyclePatternTime } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { UseFormReturn } from "react-hook-form";

import { AButton, AButtonDeleteRows } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { MSelectMinute } from "@/components/molecules/m-select-minute";
import { useTable } from "@/hooks/use-table";

interface Props {
  form: UseFormReturn<CyclePatternEditForm>;
}
export const OCyclePatternEditTable = ({ form }: Props) => {
  const { t } = useTranslation("cycle-pattern-edit");
  const { t: tCommon } = useTranslation("common");
  const watchCyclePatternTimes = form.watch("cyclePatternTimes");

  const [minutes, setMinutes] = React.useState<string>("15");

  const columns = React.useMemo<ColumnDef<CyclePatternTime>[]>(
    () => getOCyclePatternEditColumns({ t }),
    [t],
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

  /**
   * Handle delete cycle pattern times.
   * @description
   * Get selected cycle pattern times.
   * Filter out selected cycle pattern times from watch cycle pattern times.
   * Reset selected rows.
   */
  const handleDeleteManyCyclePatternTime = () => {
    const selectedOrders = new Set(selectedRows.map((row) => row.original?.cycleSurveillanceOrder));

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

    form.setValue("cyclePatternTimes", newCyclePatternTimes);
    table.toggleAllRowsSelected(false);
  };

  const handleAddCyclePatternTime = () => {
    const newCyclePatternTime = {
      cycleSurveillanceOrder: watchCyclePatternTimes.length + 1,
      cycleSurveillanceTime: Number(minutes),
    };
    form.setValue("cyclePatternTimes", [...watchCyclePatternTimes, newCyclePatternTime]);
  };

  const handleUpdateCyclePatternTime = () => {
    const selectedOrders = new Set(
      selectedRows.map((row) => row?.original?.cycleSurveillanceOrder),
    );

    const newCyclePatternTimes = watchCyclePatternTimes.map((time) =>
      selectedOrders.has(time?.cycleSurveillanceOrder)
        ? { ...time, cycleSurveillanceTime: Number(minutes) }
        : time,
    );

    form.setValue("cyclePatternTimes", newCyclePatternTimes);
  };

  return (
    <div className="flex gap-4">
      <ATable
        table={table}
        noDataText={t("table.empty")}
        classNames={{
          wrapper: "gap-0",
          container: "[&_[data-slot=table-container]]:h-[264px]",
        }}
      />
      <div className="space-y-6 w-[240px] shrink-0">
        <div className="flex gap-1 items-center">
          <MSelectMinute
            id="monitoring-time"
            label={t("information.monitoringTime.label")}
            value={minutes}
            onChange={(value) => setMinutes(value)}
            className="w-full"
            minuteRange={[2, 60]}
          />
          <Body2>{tCommon("timeUnit.minute")}</Body2>
        </div>
        <div className="flex flex-col gap-4">
          <AButton type="button" aria-label="Add" onClick={handleAddCyclePatternTime}>
            {t("actions.add")}
          </AButton>
          <AButton type="button" aria-label="Update" onClick={handleUpdateCyclePatternTime}>
            {t("actions.update")}
          </AButton>
          <AButtonDeleteRows
            onDelete={handleDeleteManyCyclePatternTime}
            onClearSelectedRows={() => table.toggleAllRowsSelected(false)}
            selectedRows={selectedRows.length}
            classNames={{
              wrrapper: "w-full",
            }}
            disabled={selectedRows.length === 0}
          />
        </div>
      </div>
    </div>
  );
};
