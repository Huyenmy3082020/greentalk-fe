// o-modal-search-points.tsx
import { Search } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { getSearchPointColumns } from "./o-surveillance-control-columns";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";
import type { SearchPoint } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select";
import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { usePointGroupQuery } from "@/services/hooks";

// ---- Props ----
interface OModalSearchPointsProps {
  selectedGroup: string;
  searchPoints: SearchPoint[];
  selectedSearchPoint: SearchPoint | null;
  isLoading: boolean;
  onGroupChange: (group: string) => void;
  onSearch: () => void;
  onSelectPoint: (point: SearchPoint) => void;
}

export const OModalSearchPoints = ({
  selectedGroup,
  searchPoints,
  selectedSearchPoint,
  isLoading,
  onGroupChange,
  onSearch,
  onSelectPoint,
}: OModalSearchPointsProps) => {
  const { t } = useTranslation("surveillance-control");

  // ---- Group options ----

  const { data: dataGroupOptions } = usePointGroupQuery();

  const groupOptions: AMultiSelectOption[] = React.useMemo(() => {
    return (
      dataGroupOptions?.map((item) => ({
        value: String(item?.id ?? ""),
        label: String(item?.name ?? ""),
      })) ?? []
    );
  }, [dataGroupOptions]);

  // ---- Columns ----
  const columns = React.useMemo<ColumnDef<SearchPoint>[]>(
    () => getSearchPointColumns({ t, selectedSearchPoint, onSelectPoint }),
    [t, selectedSearchPoint, onSelectPoint],
  );

  // ---- Table ----
  const { table } = useTable<SearchPoint>({
    data: searchPoints,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.pointId),
    shallow: false,
    clearOnDefault: true,
    enableRowSelection: false,
    defaultColumn: {
      minSize: 60,
      maxSize: 400,
    },
  });

  return (
    <div className="flex flex-col gap-3">
      {/* ---- Group + Search ---- */}
      <div className="flex items-end gap-2">
        <ASelect
          placeholder={t("modal.pointGroupTitle")}
          label={t("modal.pointGroupTitle")}
          value={selectedGroup}
          onChange={onGroupChange}
          options={groupOptions}
          clearable
          size="xl"
          classNames={{ wrapper: "max-w-[490px]" }}
        />
        <AButton size="lg" className="min-w-17.5 shrink-0 gap-1" onClick={onSearch}>
          <Search className="w-3 h-3" />
          {t("common:button.search")}
        </AButton>
      </div>

      {/* ---- Table ---- */}
      <ATable
        table={table}
        isLoading={isLoading}
        withPagination={false}
        classNames={{
          wrapper:
            "**:data-[slot=table-container]:max-h-[250px] **:data-[slot=table-container]:min-h-[250px] **:data-[slot=table-container]:!pb-0",
          container: "border",
        }}
      />
    </div>
  );
};
