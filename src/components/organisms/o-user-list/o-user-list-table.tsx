import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ODeleteUserDialog } from "./o-delele-user-dialog";
import { OUserToorbarAction } from "./o-user-list-action";
import { getOUserListColumns } from "./o-user-list-columns";

import type { User, UserFilter } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { UseQueryStatesKeysMap, UseQueryStatesReturn } from "nuqs";

import { ATable, type ATableRowsAction } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { ROUTES } from "@/lib/configs";

interface OUserListTableProps {
  data: User[];
  filter: UserFilter;
  setFilter: UseQueryStatesReturn<UseQueryStatesKeysMap<UserFilter>>[1];
  isLoading: boolean;
}

export const OUserListTable = ({ data, filter, setFilter, isLoading }: OUserListTableProps) => {
  const { t } = useTranslation("user");
  const navigate = useNavigate();
  const [rowsAction, setRowsAction] = React.useState<ATableRowsAction<User> | null>(null);

  const columns = React.useMemo<ColumnDef<User>[]>(
    () => getOUserListColumns({ t, setRowsAction }),
    [t],
  );

  const { table } = useTable<User>({
    data: data,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.userId),
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 60,
      maxSize: 800,
    },
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const usersToDelete = rowsAction?.rows?.map((row) => row.original) ?? [];

  const handleToggleDeleteDialog = () => {
    setRowsAction({ variant: "delete", rows: selectedRows });
  };
  const handleNavigateCreate = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.USER_EDIT);
  };
  return (
    <ATable
      table={table}
      withPagination={false}
      isLoading={isLoading}
      noDataText={t("noDataTable")}
    >
      <OUserToorbarAction
        table={table}
        filter={filter}
        setFilter={setFilter}
        onClickDelete={handleToggleDeleteDialog}
        onClickCreate={handleNavigateCreate}
      />

      <ODeleteUserDialog
        open={rowsAction?.variant === "delete"}
        users={usersToDelete}
        onSuccess={() => table.toggleAllRowsSelected(false)}
        onOpenChange={() => setRowsAction(null)}
      />
    </ATable>
  );
};
