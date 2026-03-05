import { parseAsString, useQueryState } from "nuqs";
import React from "react";
import { useTranslation } from "react-i18next";

import { getOPointControlListColumn } from "./o-point-control-list-column";
import { OPointControlListFilter } from "./o-point-control-list-filter";

import type { ControlListPoint } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton, AButtonFilter } from "@/components/atoms/a-button";
import { ACollapsible } from "@/components/atoms/a-collapsible/a-collapsible";
import { ATable, ATableToolbar, ATableSkeleton } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";
import { usePointControlListInfo } from "@/services/hooks";

const POINT_TYPE_OPTIONS = [
  { label: "Pi", value: "Pi" },
  { label: "Ai", value: "Ai" },
  { label: "Ai Enum", value: "Ai Enum" },
];

export const OPointControlListTable = () => {
  const { t } = useTranslation("control-list");

  const { data, isLoading } = usePointControlListInfo();

  /**
   * Query params for filtering.
   */
  const [pointName, setPointName] = useQueryState("pointName", parseAsString.withDefault(""));
  const [pointType, setPointType] = useQueryState("pointType", parseAsString.withDefault(""));

  const [pointTypes, setPointTypes] = React.useState<string[]>([]);
  const [showFilter, setShowFilter] = React.useState(false);

  /**
   * Table column definitions.
   */
  const columns = React.useMemo<ColumnDef<ControlListPoint>[]>(
    () => getOPointControlListColumn({ t }),
    [t],
  );

  /**
   * Filter data based on query params.
   */
  const filteredData = React.useMemo(() => {
    return data.filter((item) => {
      const matchName =
        !pointName || item.pointName.toLowerCase().includes(pointName.toLowerCase());

      const matchType = !pointType || item.pointType === pointType;

      return matchName && matchType;
    });
  }, [data, pointName, pointType]);

  /**
   * Initialize table instance.
   */
  const { table } = useTable<ControlListPoint>({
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
    return <ATableSkeleton columnCount={5} filterCount={1} withPagination={false} />;
  }

  return (
    <ATable table={table} withPagination={false}>
      <ATableToolbar table={table} className="flex items-center gap-2">
        {/* Toggle filter panel */}
        <AButtonFilter open={showFilter} onClick={() => setShowFilter((prev) => !prev)} />

        {/* Reset filters */}
        <AButton
          onClick={() => {
            setPointName("");
            setPointTypes([]);
            setPointType("");
          }}
        >
          {t("initialize")}
        </AButton>
      </ATableToolbar>

      {/* Filter panel (Collapsible) */}
      <ACollapsible open={showFilter} onOpenChange={setShowFilter}>
        <OPointControlListFilter
          open={showFilter}
          onOpenChange={setShowFilter}
          options={POINT_TYPE_OPTIONS}
          value={pointTypes}
          onChange={setPointTypes}
          onReset={() => {
            setPointName("");
            setPointTypes([]);
            setPointType("");
          }}
          onApply={() => {
            setPointType(pointTypes[0] ?? "");
          }}
        />
      </ACollapsible>
    </ATable>
  );
};
