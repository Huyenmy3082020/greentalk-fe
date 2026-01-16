import * as React from "react";
import { useTranslation } from "react-i18next";

import { getOCyclePatternEditColumns } from "./o-cycle-pattern-edit-columns";

import type { CyclePattern } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton, AButtonDeleteRows } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select";
import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";

export const OCyclePatternEditTable = () => {
  const { t } = useTranslation("cycle-pattern-edit");

  // Mock data (replace with API/form state later)
  const data = React.useMemo<CyclePattern[]>(
    () => [
      {
        cyclePatternId: "1",
        cyclePatternName: "Cycle Pattern 1",
        note: "Note 1",
        cyclePatternTimeInfo: "15",
        order: 1,
        time: 15,
      },
      {
        cyclePatternId: "2",
        cyclePatternName: "Cycle Pattern 2",
        note: "Note 2",
        cyclePatternTimeInfo: "10",
        order: 2,
        time: 10,
      },
      {
        cyclePatternId: "3",
        cyclePatternName: "Cycle Pattern 3",
        note: "Note 3",
        cyclePatternTimeInfo: "20",
        order: 3,
        time: 20,
      },
      {
        cyclePatternId: "4",
        cyclePatternName: "Cycle Pattern 4",
        note: "Note 4",
        cyclePatternTimeInfo: "30",
        order: 4,
        time: 30,
      },
      {
        cyclePatternId: "5",
        cyclePatternName: "Cycle Pattern 4",
        note: "Note 4",
        cyclePatternTimeInfo: "30",
        order: 4,
        time: 30,
      },
      {
        cyclePatternId: "6",
        cyclePatternName: "Cycle Pattern 4",
        note: "Note 4",
        cyclePatternTimeInfo: "30",
        order: 4,
        time: 30,
      },
    ],
    [],
  );

  const columns = React.useMemo<ColumnDef<CyclePattern>[]>(
    () => getOCyclePatternEditColumns({ t }),
    [t],
  );

  const { table } = useTable<CyclePattern>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.order),
    enablePagination: false,
    mode: "client",
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows.length;

  return (
    <div className="flex gap-4">
      <ATable
        table={table}
        noDataText={t("table.empty")}
        classNames={{
          wrapper: "gap-0",
          container: "[&_[data-slot=table-container]]:h-[296px]",
        }}
      />
      <div className="space-y-6 w-[130px] shrink-0">
        <ASelect label={t("information.monitoringTime.label")} options={[]} />
        <div className="flex flex-col gap-4">
          <AButton>{t("actions.add")}</AButton>
          <AButton>{t("actions.update")}</AButton>
          <AButtonDeleteRows
            onDelete={() => {}}
            onClearSelectedRows={() => table.toggleAllRowsSelected(false)}
            selectedRows={selectedRows}
            classNames={{
              wrrapper: "w-full",
            }}
          />
        </div>
      </div>
    </div>
  );
};
