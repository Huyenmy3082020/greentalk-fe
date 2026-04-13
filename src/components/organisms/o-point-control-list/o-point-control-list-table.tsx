"use client";

import { parseAsString, useQueryStates, type UseQueryStatesKeysMap } from "nuqs";
import React from "react";
import { useTranslation } from "react-i18next";

import { OPointControlListFilter } from "./o-point-control-action";
import { getOPointControlListColumn } from "./o-point-control-list-column";

import type { ControlListPoint, ControlListPointQuery } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";
import { usePointControlListInfo } from "@/services/hooks";

export const OPointControlListTable = () => {
  const { t } = useTranslation("control-list");

  const [filter, setFilter] = useQueryStates<UseQueryStatesKeysMap<ControlListPointQuery>>({
    groupId: parseAsString.withDefault(""),
  });

  const { data, isLoading } = usePointControlListInfo(filter as ControlListPointQuery);

  /**
   * Table column definitions.
   */
  const columns = React.useMemo<ColumnDef<ControlListPoint>[]>(
    () => getOPointControlListColumn({ t }),
    [t],
  );

  const { table } = useTable<ControlListPoint>({
    data: data ?? [],
    columns,
    pageCount: 1,
    getRowId: (row, index) => row.pointId?.toString() ?? `${row.pointName}-${index}`,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 60,
      maxSize: 800,
    },
  });

  return (
    <ATable
      table={table}
      withPagination={false}
      isLoading={isLoading}
      noDataText={t("table.noResults", "ポイントがありません。")}
    >
      <OPointControlListFilter
        filter={filter as ControlListPointQuery}
        setFilter={setFilter}
        isLoading={isLoading}
      />
    </ATable>
  );
};
