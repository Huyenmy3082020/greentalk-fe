import { PlusIcon } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { ODeleteUserDialog } from "./o-delele-user-dialog";
import { getOUserListColumns } from "./o-user-list-columns";

import type { User } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButtonDeleteRows, AButton } from "@/components/atoms/a-button";
import { ATable, ATableToolbar, ATableSkeleton } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { useListUser } from "@/services/hooks";

export const OUserListTable = () => {
  const { t } = useTranslation("user");

  const { data, isLoading } = useListUser();

  const columns = React.useMemo<ColumnDef<User>[]>(() => getOUserListColumns({ t }), [t]);
  const [openDelete, setOpenDelete] = React.useState(false);

  const { table } = useTable<User>({
    data: data ?? [],
    columns,
    pageCount: 1,
    getRowId: (row) => row.userId,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 60,
      maxSize: 800,
    },
  });
  const selectedRows = table.getFilteredSelectedRowModel().rows.length;

  const selectedUsers = table.getFilteredSelectedRowModel().rows.map((row) => row.original);

  if (isLoading) {
    return <ATableSkeleton columnCount={4} filterCount={1} withPagination={false} />;
  }

  const handleNavigateCreatePage = () => {
    // Navigation logic to create user page
  };
  const handleToggleDeleteDialog = (open: boolean) => {
    setOpenDelete(open);
  };

  return (
    <ATable table={table} withPagination={false}>
      <ATableToolbar table={table} className="flex items-center gap-2">
        {/* Delete Button - Only show when items are selected */}
        {selectedRows > 0 && (
          <AButtonDeleteRows
            selectedRows={selectedRows}
            onDelete={() => handleToggleDeleteDialog(true)}
          />
        )}

        <AButton iconLeft={<PlusIcon />} onClick={handleNavigateCreatePage}>
          {t("newRegistration")}
        </AButton>
      </ATableToolbar>

      <ODeleteUserDialog
        open={openDelete}
        users={selectedUsers}
        onSuccess={() => table.toggleAllRowsSelected(false)}
        onOpenChange={() => handleToggleDeleteDialog(false)}
      />
    </ATable>
  );
};
