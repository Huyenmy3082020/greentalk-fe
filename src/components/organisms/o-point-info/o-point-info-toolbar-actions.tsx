import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useDebounceValue } from "usehooks-ts";

import type { ATableRowAction } from "@/components/atoms/a-table";
import type { PointInfo, PointInfoListRequest } from "@/types";
import type { Table } from "@tanstack/react-table";
import type { UseQueryStatesKeysMap, UseQueryStatesReturn } from "nuqs";

import { AButtonDeleteRows, AButtonFilter, AButtonCreate } from "@/components/atoms/a-button";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { QUERY_KEYS, ROUTES } from "@/lib/configs";

interface Props {
  table: Table<PointInfo>;
  openFilter: boolean;
  filter: PointInfoListRequest;
  onOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
  onRowsAction: (action: ATableRowAction<PointInfo>) => void;
  setFilter: UseQueryStatesReturn<UseQueryStatesKeysMap<PointInfoListRequest>>[1];
}

export const OPointInfoToolbarActions = ({
  table,
  filter,
  openFilter,
  onOpenFilter,
  onRowsAction,
  setFilter,
}: Props) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useTranslation("point-info");

  const selectedRows = table.getFilteredSelectedRowModel().rows;

  const handleToggleDeleteDialog = () => {
    onRowsAction({ rows: selectedRows, variant: "delete" });
  };

  const handleNavigateCreatePage = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.POINT_INFO_EDIT);
  };

  const [keyword, setKeyword] = React.useState(filter.keyword ?? "");

  // useDebounceValue trả về tuple
  const [debouncedKeyword] = useDebounceValue(keyword, 1000);

  React.useEffect(() => {
    setFilter((prev) => ({
      ...prev,
      keyword: debouncedKeyword,
    }));
  }, [debouncedKeyword, setFilter]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setKeyword(e.target.value);
  };
  return (
    <div className="flex flex-1 flex-wrap items-center justify-between p-1 gap-4">
      <MInputSearch
        onChange={handleChange}
        placeholder={t("pointName")}
        value={keyword}
        onSearch={() => {
          queryClient.invalidateQueries({
            queryKey: QUERY_KEYS.POINT_INFO.GET_LIST(),
            exact: false,
          });
        }}
        className="w-40 lg:w-56"
        maxLength={20}
      />
      <div className="flex items-center gap-2">
        {/* Delete Button - Only show when items are selected */}

        <AButtonDeleteRows
          selectedRows={selectedRows.length}
          onDelete={handleToggleDeleteDialog}
          disabled={selectedRows.length === 0}
          onClearSelectedRows={() => table.toggleAllRowsSelected(false)}
        />

        {/* Filter Button */}
        <AButtonFilter open={openFilter} onClick={() => onOpenFilter(!openFilter)} />

        {/* Add New Button */}
        <AButtonCreate onClick={handleNavigateCreatePage} />
      </div>
    </div>
  );
};
