import { useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";

import type { User, UserFilter } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButton, AButtonDeleteRows } from "@/components/atoms/a-button";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { QUERY_KEYS } from "@/lib/configs";

interface OUserToolbarActionsProps {
  table: Table<User>;
  filter: UserFilter;
  onClickCreate?: () => void;
  onClickDelete?: () => void;
  setFilter: (filter: UserFilter) => void;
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

  const [isFetchUser, setIsFetchUser] = React.useState(false);

  const selectedRows = table.getFilteredSelectedRowModel().rows;

  /**
   * Handle filter device list
   * @description If keyword is empty, refetch list
   */
  const handleFilter = async (value: string) => {
    setIsFetchUser(true);

    const newFilter = { ...filter, keyword: value };
    setFilter(newFilter);

    await queryClient.refetchQueries({
      queryKey: QUERY_KEYS.USER.LIST(newFilter),
    });

    setIsFetchUser(false);
  };

  return (
    <div className="flex flex-1 flex-wrap items-center justify-between p-1 gap-4">
      {/*  Search input – LEFT */}
      <MInputSearch
        placeholder={t("userName")}
        value={filter.keyword}
        onSearch={(value) => handleFilter(value as string)}
        className="w-40 lg:w-56"
        maxLength={20}
        disabled={isFetchUser}
        isLoading={isFetchUser}
      />

      {/*  Actions – RIGHT */}
      <div className="flex items-center gap-2">
        <AButtonDeleteRows
          selectedRows={selectedRows.length}
          disabled={selectedRows.length === 0}
          onDelete={onClickDelete}
          onClearSelectedRows={() => table.toggleAllRowsSelected(false)}
        />

        <AButton iconLeft={<PlusIcon />} onClick={onClickCreate}>
          {t("newRegistration")}
        </AButton>
      </div>
    </div>
  );
};
