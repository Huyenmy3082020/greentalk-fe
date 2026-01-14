import React from "react";
import { useTranslation } from "react-i18next";

import { getODeviceTableColumn } from "./o-device-column";
import { ODeleteDeviceDialog } from "./o-device-delete-dialog";
import { DeviceFilter } from "./o-device-filter";
import { ODeviceToolbarActions } from "./o-device-toolbar-actions";

import type { DeviceList } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable, ATableSkeleton } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { useDeviceListQuery } from "@/services/hooks/use-device";

// mock options
export const MAKER_OPTIONS = [
  { label: "Mitsubishi Electric", value: "mitsubishi" },
  { label: "Panasonic", value: "panasonic" },
  { label: "Omron", value: "omron" },
  { label: "Yokogawa", value: "yokogawa" },
  { label: "Siemens", value: "siemens" },
];
export const PRODUCT_OPTIONS = [
  { label: "FX3U-32MR", value: "fx3u-32mr" },
  { label: "FP0R-C14", value: "fp0r-c14" },
  { label: "CJ2M-CPU13", value: "cj2m-cpu13" },
  { label: "CP1H-XA40DT1-D", value: "cp1h-xa40dt1-d" },
  { label: "Q06UDVCPU", value: "q06udvcpu" },
];

export const ODeviceTable = () => {
  const { t } = useTranslation("device");

  /** filter state */
  const [showFilter, setShowFilter] = React.useState(false);
  const [makers, setMakers] = React.useState<string[]>([]);
  const [products, setProducts] = React.useState<string[]>([]);

  const [makerName, setMakerName] = React.useState("");
  const [deviceProductName, setDeviceProductName] = React.useState("");
  const { data = [], isLoading } = useDeviceListQuery();
  const [openDelete, setOpenDelete] = React.useState(false);

  /**
   * Filter data based on query params.
   */
  const filteredData = React.useMemo(() => {
    return data.filter((item) => {
      const matchMaker =
        !makerName || item.makerName?.toLowerCase().includes(makerName.toLowerCase());

      const matchProduct =
        !deviceProductName ||
        item.deviceProductName?.toLowerCase().includes(deviceProductName.toLowerCase());

      return matchMaker && matchProduct;
    });
  }, [data, makerName, deviceProductName]);
  const columns = React.useMemo<ColumnDef<DeviceList>[]>(() => getODeviceTableColumn({ t }), [t]);

  const { table } = useTable<DeviceList>({
    data: filteredData,
    columns,
    pageCount: 1,
    getRowId: (row) => row.deviceId,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 80,
      maxSize: 800,
    },
  });

  if (isLoading) {
    return <ATableSkeleton columnCount={6} filterCount={0} withPagination={false} />;
  }
  const selectedRows = table.getFilteredSelectedRowModel().rows.length;
  const handleToggleDeleteDialog = (open: boolean) => {
    setOpenDelete(open);
  };

  // get selected devices
  const selectedDevices = table.getFilteredSelectedRowModel().rows.map((row) => row.original);

  // reset filter handlers
  const handleResetFilter = () => {
    setMakers([]);
    setProducts([]);
    setMakerName("");
    setDeviceProductName("");
  };

  // apply filter handlers
  const handleApplyFilter = () => {
    setMakerName(makers[0] ?? "");
    setDeviceProductName(products[0] ?? "");
  };
  return (
    <>
      <ATable table={table} withPagination={false}>
        <ODeviceToolbarActions
          table={table}
          selectedRows={selectedRows}
          showFilter={showFilter}
          onToggleFilter={() => setShowFilter((prev) => !prev)}
          onClickDelete={() => handleToggleDeleteDialog(true)}
        />

        <DeviceFilter
          open={showFilter}
          onOpenChange={setShowFilter}
          makerOptions={MAKER_OPTIONS}
          productOptions={PRODUCT_OPTIONS}
          makerValue={makers}
          productValue={products}
          onMakerChange={setMakers}
          onProductChange={setProducts}
          onReset={handleResetFilter}
          onApply={handleApplyFilter}
        />
      </ATable>

      <ODeleteDeviceDialog
        open={openDelete}
        onOpenChange={handleToggleDeleteDialog}
        devices={selectedDevices}
        onSuccess={() => table.toggleAllRowsSelected(false)}
      />
    </>
  );
};
