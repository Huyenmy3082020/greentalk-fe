import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { useDebounceValue } from "usehooks-ts";

import type { User, UserFilter } from "@/types";
import type { Table } from "@tanstack/react-table";
import type { UseQueryStatesKeysMap, UseQueryStatesReturn } from "nuqs";

import { AButtonDeleteRows, AButtonCreate } from "@/components/atoms/a-button";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { QUERY_KEYS } from "@/lib/configs";

interface OUserToolbarActionsProps {
  table: Table<User>;
  filter: UserFilter;
  onClickCreate?: () => void;
  onClickDelete?: () => void;
  setFilter: UseQueryStatesReturn<UseQueryStatesKeysMap<UserFilter>>[1];
  isLoading?: boolean;
}

export const OUserToorbarAction = ({
  table,
  filter,
  onClickCreate,
  setFilter,
  onClickDelete,
}: OUserToolbarActionsProps) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation("user");

  const selectedRows = table.getFilteredSelectedRowModel().rows;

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
      {/*  Search input – LEFT */}
      <MInputSearch
        placeholder={t("userName")}
        value={keyword}
        onChange={handleChange}
        onSearch={() => {
          queryClient.invalidateQueries({
            queryKey: QUERY_KEYS.USER.LIST(),
            exact: false,
          });
        }}
        className="w-40 lg:w-56"
        maxLength={20}
      />

      {/*  Actions – RIGHT */}
      <div className="flex items-center gap-2">
        <AButtonDeleteRows
          selectedRows={selectedRows.length}
          disabled={selectedRows.length === 0}
          onDelete={onClickDelete}
          onClearSelectedRows={() => table.toggleAllRowsSelected(false)}
        />

        <AButtonCreate onClick={onClickCreate} />
      </div>
    </div>
  );
};
