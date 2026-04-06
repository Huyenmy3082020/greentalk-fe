import React from "react";
import { useTranslation } from "react-i18next";

import { getODevicePointBatchColumns } from "./o-device-point-batch-edit-column";

import type { DevicePointBatch } from "@/types";

import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";

interface Props {
  points: DevicePointBatch[];
  isLoading: boolean;
}

export const ODevicePointBatchEditTable = ({ points, isLoading }: Props) => {
  const { t } = useTranslation("device-batch");
  const columns = React.useMemo(() => getODevicePointBatchColumns({ t, points }), [t, points]);

  const { table } = useTable({
    data: points,
    columns,
    getRowId: (row) => String(row.deviceDataId),
    pageCount: 1,
  });

  return (
    <ATable
      table={table}
      classNames={{
        container: "**:data-[slot=table-container]:max-h-[500px]",
      }}
      isLoading={isLoading}
    />
  );
};
