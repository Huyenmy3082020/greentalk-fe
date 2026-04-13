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
import { usePermission } from "@/hooks/use-permission";
import { ROUTES } from "@/lib/configs";
import { PERMISSIONS } from "@/lib/constants";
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
  const canViewDeviceView = usePermission(PERMISSIONS.DEVICE.VIEW);
  const [rowsAction, setRowsAction] = React.useState<ATableRowsAction<Device> | null>(null);
  const columns = React.useMemo<ColumnDef<Device>[]>(
    () => getODeviceTableColumn({ t, setRowsAction, canViewDeviceView }),
    [t, setRowsAction, canViewDeviceView],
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
  const handleReset = () => {
    setFilter({
      ...filter,
      deviceMakerId: [],
    });
    table.resetRowSelection();
  };

  return (
    <>
      <ATable
        table={table}
        withPagination={false}
        isLoading={isLoading}
        noDataText={t("pointSelection.noPoints")}
      >
        <ODeviceToolbarActions
          table={table}
          openFilter={showFilter}
          onOpenFilter={setShowFilter}
          filter={filter}
          setFilter={setFilter}
          onClickCreate={handleNavigateCreate}
          isLoading={isLoading}
          setRowsAction={setRowsAction}
          canViewDeviceView={canViewDeviceView}
        />

        <DeviceFilter
          open={showFilter}
          onOpenChange={setShowFilter}
          filter={filter}
          onRest={handleReset}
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
