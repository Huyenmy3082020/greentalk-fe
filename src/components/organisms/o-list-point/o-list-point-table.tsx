import { parseAsString, useQueryState } from "nuqs";
import React from "react";
import { useTranslation } from "react-i18next";

import { getOListTablePointColumn } from "./o-list-point-columns";

import type { Point } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable, ATableToolbar, ATableSkeleton } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { useListPoints } from "@/services/hooks";

export const OListPointTable = () => {
  const { t } = useTranslation("list");
  const [pointName] = useQueryState("pointName", parseAsString.withDefault(""));

  const columns = React.useMemo<ColumnDef<Point>[]>(() => getOListTablePointColumn({ t }), [t]);

  const { data, isLoading } = useListPoints();

  const filteredData = React.useMemo(() => {
    return data.filter((project) => {
      const matchesTitle =
        pointName === "" || project.pointName.toLowerCase().includes(pointName.toLowerCase());

      return matchesTitle;
    });
  }, [pointName, data]);

  const { table } = useTable<Point>({
    data: filteredData,
    columns,
    pageCount: 1,
    getRowId: (row, index) => row.id ?? `${row.pointName}-${index}`,
    shallow: false,
    clearOnDefault: true,
  });

  if (isLoading) {
    return <ATableSkeleton columnCount={8} filterCount={2} withPagination={false} />;
  }

  return (
    <ATable table={table} withPagination={false}>
      <ATableToolbar table={table} />
    </ATable>
  );
};
