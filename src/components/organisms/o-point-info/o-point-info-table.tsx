"use client";

import {
  parseAsArrayOf,
  parseAsString,
  useQueryState,
  useQueryStates,
  type UseQueryStatesKeysMap,
} from "nuqs";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { getOPointInfoTableColumn } from "./o-point-info-columns";
import { OPointInfoFilter } from "./o-point-info-filter";
import { OPointInfoToolbarActions } from "./o-point-info-toolbar-actions";

import type { FilterPointInfo, PointInfo } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable, ATableToolbar, ATableSkeleton } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { usePointInfoQuery } from "@/services/hooks";

export const OPointInfoTable = () => {
  const { t } = useTranslation("point-info");
  const { data: pointInfoList, isLoading } = usePointInfoQuery();
  const [searchQuery] = useQueryState("search", parseAsString.withDefault(""));

  const [filterQuery, setFilterQuery] = useQueryStates<UseQueryStatesKeysMap<FilterPointInfo>>({
    groupId: parseAsString.withDefault(""),
    type: parseAsArrayOf(parseAsString, ";").withDefault([]),
    unit: parseAsArrayOf(parseAsString, ";").withDefault([]),
  });

  const [openFilter, setOpenFilter] = React.useState<boolean>(false);

  const columns = React.useMemo<ColumnDef<PointInfo>[]>(() => getOPointInfoTableColumn({ t }), [t]);

  // Filter data based on search query and applied filters
  const filteredData = React.useMemo(() => {
    let data = pointInfoList;

    // Apply search filter
    if (searchQuery) {
      data = data.filter((point) => {
        const matchesName = point.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesName;
      });
    }

    const filter = filterQuery as FilterPointInfo;
    // Check whether the filter contains any active criteria.
    if (Boolean(filter.groupId) || filter.type.length > 0 || filter.unit.length > 0) {
      data = data.filter((point) => {
        const matchesGroup = !filter.groupId || point.groupId === filter.groupId;
        const matchesType = filter.type.length === 0 || filter.type.includes(point.type);
        const matchesUnit = filter.unit.length === 0 || filter.unit.includes(point.unit);
        return matchesGroup && matchesType && matchesUnit;
      });
    }
    return data;
  }, [searchQuery, filterQuery, pointInfoList]);

  /**
   * Sync filter state to URL (nuqs) when user clicks Apply.
   * @param data - Filter values chosen in the filter UI.
   */
  const handleFilter = (data: FilterPointInfo) => {
    setFilterQuery({
      groupId: data.groupId,
      type: data.type,
      unit: data.unit,
    });
  };

  /**
   * Reset filter params in URL back to defaults.
   * @param _unused - No params.
   */
  const handleResetFilter = () => {
    setFilterQuery({
      groupId: "",
      type: [],
      unit: [],
    });
  };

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
      <OPointInfoFilter
        filter={filterQuery as FilterPointInfo}
        onFilter={handleFilter}
        onRest={handleResetFilter}
        open={openFilter}
        onOpenChange={setOpenFilter}
      />
    </ATable>
  );
};
