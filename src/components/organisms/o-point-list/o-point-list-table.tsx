import {
  parseAsArrayOf,
  parseAsString,
  useQueryState,
  useQueryStates,
  type UseQueryStatesKeysMap,
} from "nuqs";
import React from "react";
import { useTranslation } from "react-i18next";

import { getOPointListTableColumn } from "./o-point-list-columns";
import { OPointListFilter } from "./o-point-list-filter";
import { OPointListToolbarActions } from "./o-point-list-toolbar-actions";

import type { FilterPoint, Point } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable, ATableToolbar, ATableSkeleton } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { useListPoints } from "@/services/hooks";

export const OPointListTable = () => {
  const { t } = useTranslation("list");

  // Get columns
  const columns = React.useMemo<ColumnDef<Point>[]>(() => getOPointListTableColumn({ t }), [t]);

  // Query
  const { data, isLoading } = useListPoints();

  // Search and Filter state
  const [pointName] = useQueryState("pointName", parseAsString.withDefault(""));
  const [filterQuery, setFilterQuery] = useQueryStates<UseQueryStatesKeysMap<FilterPoint>>({
    groupId: parseAsString.withDefault(""),
    status: parseAsString.withDefault(""),
    pointType: parseAsArrayOf(parseAsString, ";").withDefault([]),
    alert: parseAsArrayOf(parseAsString, ";").withDefault([]),
  });

  // State
  const [openFilter, setOpenFilter] = React.useState<boolean>(false);

  // Filter data with Search or Filter state
  const filteredData = React.useMemo(() => {
    return data.filter((project) => {
      const matchesTitle =
        pointName === "" || project.pointName.toLowerCase().includes(pointName.toLowerCase());

      return matchesTitle;
    });
  }, [pointName, data]);

  /**
   * Sync filter state to URL (nuqs) when user clicks Apply.
   * @param data - Filter values chosen in the filter UI.
   */
  const handleFilter = (data: FilterPoint) => {
    setFilterQuery({
      groupId: data.groupId,
      status: data.status,
      pointType: data.pointType,
      alert: data.alert,
    });
  };

  /**
   * Reset filter params in URL back to defaults.
   * @param _unused - No params.
   */
  const handleResetFilter = () => {
    setFilterQuery({ groupId: "", status: "", pointType: [], alert: [] });
  };

  // Table config
  const { table } = useTable<Point>({
    data: filteredData,
    columns,
    pageCount: 1,
    getRowId: (row, index) => row.pointId ?? `${row.pointName}-${index}`,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 60,
      maxSize: 800,
    },
  });

  if (isLoading) {
    return <ATableSkeleton columnCount={8} filterCount={2} withPagination={false} />;
  }

  return (
    <ATable table={table} withPagination={false}>
      <ATableToolbar table={table}>
        <OPointListToolbarActions
          table={table}
          openFilter={openFilter}
          setOpenFilter={setOpenFilter}
        />
      </ATableToolbar>
      <OPointListFilter
        filter={filterQuery as FilterPoint}
        onFilter={handleFilter}
        onRest={handleResetFilter}
        open={openFilter}
        onOpenChange={setOpenFilter}
      />
    </ATable>
  );
};
