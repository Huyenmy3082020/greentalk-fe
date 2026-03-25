import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { useTranslation } from "react-i18next";

import type { ATableRowsAction } from "@/components/atoms/a-table";
import type { DeviceFilterQuery, Device } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButtonDeleteRows, AButtonFilter, AButtonCreate } from "@/components/atoms/a-button";
import { MInputSearch } from "@/components/molecules/m-input-search";
import { QUERY_KEYS } from "@/lib/configs";

interface ODeviceToolbarActionsProps {
  table: Table<Device>;
  openFilter: boolean;
  filter: DeviceFilterQuery;
  setFilter: (filter: DeviceFilterQuery) => void;
  onOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
  onClickCreate?: () => void;
  onClickDelete?: () => void;
  setRowsAction: (rowsAction: ATableRowsAction<Device>) => void;
  isLoading?: boolean;
  canViewDeviceView: boolean;
}

export const ODeviceToolbarActions = ({
  table,
  filter,
  openFilter,
  onOpenFilter,
  setFilter,
  onClickCreate,
  setRowsAction,
  canViewDeviceView,
}: ODeviceToolbarActionsProps) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation("device");

  const [isFetchingDeviceList, setIsFetchingDeviceList] = React.useState(false);

  const selectedRows = table.getFilteredSelectedRowModel().rows;

  const handleToggleDeleteDialog = () => {
    setRowsAction({ variant: "delete", rows: selectedRows });
  };
  /**
   * Handle filter device list
   * @description If keyword is empty, refetch list
   */
  const handleFilter = async (value: string) => {
    setIsFetchingDeviceList(true);

    const newFilter = { ...filter, deviceName: value };
    setFilter(newFilter);

    if (!value.trim()) {
      await queryClient.refetchQueries({
        queryKey: QUERY_KEYS.DEVICE.LIST(newFilter),
        exact: true,
      });
    }

    setIsFetchingDeviceList(false);
  };

  return (
    <div className="flex flex-1 flex-wrap items-center justify-between p-1 gap-4">
      {/*  Search input – LEFT */}
      <MInputSearch
        placeholder={t("deviceName")}
        value={filter.deviceName}
        onSearch={(value) => handleFilter(value as string)}
        className="w-40 lg:w-56"
        maxLength={20}
        disabled={isFetchingDeviceList}
        isLoading={isFetchingDeviceList}
      />

      {/*  Actions – RIGHT */}
      <div className="flex items-center gap-2">
        <AButtonDeleteRows
          selectedRows={selectedRows.length}
          disabled={selectedRows.length === 0}
          onDelete={handleToggleDeleteDialog}
          onClearSelectedRows={() => table.toggleAllRowsSelected(false)}
        />

        <AButtonFilter open={openFilter} onClick={() => onOpenFilter(!openFilter)} />
        <AButtonCreate onClick={onClickCreate} disabled={!canViewDeviceView} />
      </div>
    </div>
  );
};
