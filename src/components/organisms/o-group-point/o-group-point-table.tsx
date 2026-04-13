import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { OPointGroupToolbarActions } from "./o-group-point-action";
import { getOPointGroupTableColumn } from "./o-group-point-column";
import { OGroupPointDelete } from "./o-group-point-delete";

import type { PointGroupInfoResponse } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable, type ATableRowsAction } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { usePermission } from "@/hooks/use-permission";
import { QUERY_KEYS, ROUTES } from "@/lib/configs";
import { PERMISSIONS } from "@/lib/constants";
import { queryClient } from "@/providers/query-client";
import {
  usePointGroupMainGroupsQuery,
  usePointGroupSearchQuery,
} from "@/services/hooks/use-point-group";

export const OPointGroupTable = () => {
  const { t } = useTranslation("point-group");
  const canCreate = usePermission(PERMISSIONS.POINT_GROUP.CREATE);
  const canDelete = usePermission(PERMISSIONS.POINT_GROUP.DELETE);
  const canView = usePermission(PERMISSIONS.POINT_GROUP.VIEW);

  const [searchGroupId, setSearchGroupId] = React.useState<number | undefined>(undefined);

  const { data, isLoading } = usePointGroupSearchQuery(
    searchGroupId !== undefined ? { groupId: searchGroupId } : undefined,
  );
  const { data: mainGroups } = usePointGroupMainGroupsQuery();

  const [rowsAction, setRowsAction] =
    React.useState<ATableRowsAction<PointGroupInfoResponse> | null>(null);

  const navigate = useNavigate();
  const columns = React.useMemo<ColumnDef<PointGroupInfoResponse>[]>(
    () => getOPointGroupTableColumn({ t, setRowsAction, canDelete }),
    [t, canDelete],
  );

  const { table } = useTable<PointGroupInfoResponse>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.groupId),
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 80,
      maxSize: 800,
    },
  });

  const handeOnClick = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.POINT_GROUP_EDIT);
  };

  /**
   * Description: Handles group selection change and resets search when cleared.
   * @param {string} value - The new group ID value
   * @returns {void}
   */
  const handleGroupChange = React.useCallback((value: number | undefined) => {
    setSearchGroupId(value);
  }, []);

  /**
   * Handle search by groupId from the main groups dropdown
   * @param groupId - selected main group ID, undefined to show all
   */
  const handleSearch = async (groupId: number | undefined) => {
    setSearchGroupId(groupId);
    if (!groupId || groupId === searchGroupId) {
      await queryClient.refetchQueries({
        queryKey: QUERY_KEYS.POINT_GROUP.SEARCH({
          groupId: groupId,
        }),
        exact: false,
      });
    }
  };

  /**
   * Handle delete group using the new API endpoint
   * Filters out default group (groupId = 0) which cannot be deleted
   */
  const handleDeleteSuccess = () => {
    table.resetRowSelection();
    setRowsAction(null);
  };

  return (
    <div className="min-h-0">
      <ATable
        table={table}
        withPagination={false}
        isLoading={isLoading}
        noDataText={t("table.noResults")}
      >
        <OPointGroupToolbarActions
          table={table}
          onClickCreate={handeOnClick}
          canCreate={canCreate}
          onChange={handleGroupChange}
          onSearch={handleSearch}
          mainGroups={mainGroups}
          canView={canView}
        />
      </ATable>
      <OGroupPointDelete
        open={rowsAction?.variant === "delete"}
        onOpenChange={(open) => setRowsAction(open ? rowsAction : null)}
        groups={rowsAction?.rows ?? []}
        onSuccess={handleDeleteSuccess}
      />
    </div>
  );
};
