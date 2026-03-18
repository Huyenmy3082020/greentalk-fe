import { parseAsString, useQueryState } from "nuqs";
import React from "react";
import { useTranslation } from "react-i18next";

import { getOPointControlListColumn } from "./o-point-control-list-column";
import { OPointControlListFilter } from "./o-point-control-list-filter";

import type { ControlListPoint } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton, AButtonFilter } from "@/components/atoms/a-button";
import { ACollapsible } from "@/components/atoms/a-collapsible/a-collapsible";
import { ATable, ATableToolbar } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";
import { useGroupControlListInfo, usePointControlListInfo } from "@/services/hooks";

export const OPointControlListTable = () => {
  const { t } = useTranslation("control-list");

  const [pointTypes, setPointTypes] = React.useState<number[]>([]);
  const [showFilter, setShowFilter] = React.useState(false);

  const { data, isLoading } = usePointControlListInfo(pointTypes);
  const { data: groupData } = useGroupControlListInfo();

  const groupOptions = groupData.map((group) => ({
    label: group.name,
    value: group.id.toString(),
  }));

  /**
   * Query params for filtering.
   */
  const [pointName, setPointName] = useQueryState("pointName", parseAsString.withDefault(""));
  const [pointType, setPointType] = useQueryState("pointType", parseAsString.withDefault(""));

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
    return data?.filter((item) => {
      const matchName =
        !pointName || item.pointName.toLowerCase().includes(pointName.toLowerCase());

      const matchType = !pointType || item.pointType === pointType;

      return matchName && matchType;
    });
  }, [data, pointName, pointType]);

  console.log("filteredData", filteredData);

  /**
   * Initialize table instance.
   */
  const { table } = useTable<ControlListPoint>({
    data: data,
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

  return (
    <ATable table={table} withPagination={false} isLoading={isLoading}>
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
          options={groupOptions}
          value={pointTypes.map(String)}
          onChange={(value) => setPointTypes(value.map(Number))}
          onReset={() => {
            setPointName("");
            setPointTypes([]);
            setPointType("");
          }}
          onApply={() => {
            setPointType(pointTypes[0].toString() ?? "");
          }}
        />
      </ACollapsible>
    </ATable>
  );
};
