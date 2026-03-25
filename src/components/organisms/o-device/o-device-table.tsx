import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { getODeviceTableColumn } from "./o-device-column";
import { ODeleteDeviceDialog } from "./o-device-delete-dialog";
import { DeviceFilter } from "./o-device-filter";
import { ODeviceToolbarActions } from "./o-device-toolbar-actions";

import type { DeviceFilterQuery, Device } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable, type ATableRowsAction } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { ROUTES } from "@/lib/configs";
import { notification } from "@/lib/notification";

interface ODeviceTableProps {
  filter: DeviceFilterQuery;
  setFilter: (filter: DeviceFilterQuery) => void;
  data: Device[];
  isLoading?: boolean;
}
export const ODeviceTable = ({ filter, setFilter, data, isLoading }: ODeviceTableProps) => {
  const { t } = useTranslation("device");
  const navigate = useNavigate();
  const [showFilter, setShowFilter] = React.useState(false);

  const [rowsAction, setRowsAction] = React.useState<ATableRowsAction<Device> | null>(null);
  const columns = React.useMemo<ColumnDef<Device>[]>(
    () => getODeviceTableColumn({ t, setRowsAction }),
    [t],
  );

  const { table } = useTable<Device>({
    data: data,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.deviceId),
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 80,
      maxSize: 800,
    },
  });

  const handleNavigateCreate = () => {
    if (data.length >= 20) {
      notification.error(t("maxDeviceRegistrationError"));
      return;
    }
    navigate(ROUTES.DASHBOARD.UTILITY.DEVICE_EDIT);
  };

  return (
    <>
      <ATable table={table} withPagination={false} isLoading={isLoading}>
        <ODeviceToolbarActions
          table={table}
          openFilter={showFilter}
          onOpenFilter={setShowFilter}
          filter={filter}
          setFilter={setFilter}
          onClickCreate={handleNavigateCreate}
          isLoading={isLoading}
          setRowsAction={setRowsAction}
        />

        <DeviceFilter
          open={showFilter}
          onOpenChange={setShowFilter}
          filter={filter}
          onFilter={setFilter}
        />
      </ATable>

      <ODeleteDeviceDialog
        open={rowsAction?.variant === "delete"}
        devices={rowsAction?.rows.map((row) => row?.original) ?? []}
        onSuccess={() => table.toggleAllRowsSelected(false)}
        onOpenChange={() => setRowsAction(null)}
      />
    </>
  );
};
