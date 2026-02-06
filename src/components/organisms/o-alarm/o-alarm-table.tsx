import React from "react";
import { useTranslation } from "react-i18next";

import { getOAlarmListTableColumn } from "./o-alarm-column";
import { OAlarmConfirmDialog } from "./o-alarm-confirm-dialog";
import { OAlarmFilter } from "./o-alarm-filter";
import { OAlarmToolbarActions } from "./o-alarm-toorbar-actions";

import type { Alarm, AlarmFilterQuery } from "@/types/alarm.type";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";

export type FilterAlarm = {
  pointName: string;
  alertLevel: number[];
  surveillanceType: number[];
  confirmed: string; // "0" | "1" | ""
};

interface OAlarmTableProps {
  data: Alarm[];
  isLoading: boolean;
  filter: AlarmFilterQuery;
  setFilter: (filter: AlarmFilterQuery) => void;
}

export const OAlarmTable = ({ data, isLoading, filter, setFilter }: OAlarmTableProps) => {
  const { t } = useTranslation("alarm");
  const [selectedAlarm, setSelectedAlarm] = React.useState<Alarm | null>(null);
  const [openConfirm, setOpenConfirm] = React.useState<boolean>(false);
  const onClickConfirm = (alarm: Alarm) => {
    setSelectedAlarm(alarm);
    setOpenConfirm(true);
  };

  const columns = React.useMemo<ColumnDef<Alarm>[]>(
    () =>
      getOAlarmListTableColumn({
        t,
        onUpdate: onClickConfirm,
      }),
    [t],
  );

  const [openFilter, setOpenFilter] = React.useState<boolean>(false);

  const { table } = useTable<Alarm>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row, index) => row.eventId ?? `alarm-${index}`,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 60,
      maxSize: 800,
    },
  });

  return (
    <>
      <ATable
        table={table}
        withPagination={false}
        getRowStyle={(row) => ({
          backgroundColor: row.original.alertColor ?? "bg-foreground",
        })}
        isLoading={isLoading}
      >
        <OAlarmToolbarActions
          openFilter={openFilter}
          onOpenFilter={setOpenFilter}
          filter={filter}
          onFilterChange={(partial) => setFilter({ ...filter, ...partial })}
        />
        <OAlarmFilter
          open={openFilter}
          onOpenChange={setOpenFilter}
          filter={filter}
          onFilter={setFilter}
        />
      </ATable>
      <OAlarmConfirmDialog
        open={openConfirm}
        onOpenChange={setOpenConfirm}
        alarm={selectedAlarm}
        onSuccess={() => {
          setOpenConfirm(false);
          setSelectedAlarm(null);
        }}
      />
    </>
  );
};
