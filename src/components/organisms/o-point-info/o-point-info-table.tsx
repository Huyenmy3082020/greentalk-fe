"use client";

import { parseAsString, useQueryState } from "nuqs";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { getOPointInfoTableColumn } from "./o-point-info-columns";
import { OPointInfoFilter } from "./o-point-info-filter";
import { OPointInfoToolbarActions } from "./o-point-info-toolbar-actions";

import type { PointInfo } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable, ATableToolbar, ATableSkeleton } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";

// Mock data - Trong thực tế sẽ lấy từ API
const mockPointSettings: PointInfo[] = [
  {
    id: 1,
    name: "増減電力能力エネタル・H1",
    type: "Pi",
    unit: "kWh",
    device: "デバイス情報",
    demand: "デマンドポイント登録: 11",
  },
  {
    id: 2,
    name: "増減電力能力エネタル・H1",
    type: "Pi",
    unit: "kW",
    device: "デバイス情報",
    demand: "—",
  },
  {
    id: 3,
    name: "増減電力能力エネタル・H1",
    type: "Ai",
    unit: "kWh",
    device: "デバイス情報",
    demand: "—",
  },
  {
    id: 4,
    name: "増減電力能力エネタル・H1",
    type: "Ai",
    unit: "kW",
    device: "デバイス情報",
    demand: "—",
  },
  {
    id: 5,
    name: "増減電力能力エネタル・H1",
    type: "Pi",
    unit: "kW",
    device: "デバイス情報",
    demand: "—",
  },
  {
    id: 6,
    name: "増減電力能力エネタル・H1-増減電力能力エネタル・H1-増減電力能力エネタル・H1.増減電力能力エネタル・H1",
    type: "Ai",
    unit: "kWh",
    device: "デバイス情報",
    demand: "—",
  },
  {
    id: 7,
    name: "増減電力能力エネタル・H1",
    type: "Ai",
    unit: "kWh",
    device: "デバイス情報",
    demand: "—",
  },
  {
    id: 8,
    name: "増減電力能力エネタル・H1",
    type: "Pi",
    unit: "kW",
    device: "デバイス情報",
    demand: "—",
  },
  {
    id: 9,
    name: "増減電力能力エネタル・H1",
    type: "Pi",
    unit: "kWh",
    device: "デバイス情報",
    demand: "—",
  },
  {
    id: 10,
    name: "増減電力能力エネタル・H1",
    type: "Ai",
    unit: "kW",
    device: "デバイス情報",
    demand: "—",
  },
];

export const OPointInfoTable = () => {
  const { t } = useTranslation("point-info");
  const [searchQuery] = useQueryState("search", parseAsString.withDefault(""));

  const [isLoading] = React.useState(false);
  const [openFilter, setOpenFilter] = React.useState<boolean>(false);

  const columns = React.useMemo<ColumnDef<PointInfo>[]>(() => getOPointInfoTableColumn({ t }), [t]);

  // Filter data based on search query and applied filters
  const filteredData = React.useMemo(() => {
    let data = mockPointSettings;

    // Apply search filter
    if (searchQuery) {
      data = data.filter((point) => {
        const matchesName = point.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType = point.type.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesDevice = point.device?.toLowerCase().includes(searchQuery.toLowerCase());

        return matchesName || matchesType || matchesDevice;
      });
    }
    return data;
  }, [searchQuery]);

  const { table } = useTable<PointInfo>({
    data: filteredData,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.id),
    shallow: false,
    clearOnDefault: true,
    enableRowSelection: true,
  });

  if (isLoading) {
    return <ATableSkeleton columnCount={7} filterCount={2} withPagination={false} />;
  }

  return (
    <ATable table={table}>
      <ATableToolbar table={table}>
        <OPointInfoToolbarActions
          table={table}
          openFilter={openFilter}
          setOpenFilter={setOpenFilter}
        />
      </ATableToolbar>
      {openFilter && <OPointInfoFilter />}
    </ATable>
  );
};
