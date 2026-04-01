import React from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { getODevicePointBatchColumns } from "./o-device-point-batch-edit-column";
import { useDevicePointBatchEditContext } from "./o-device-point-batch-edit-provider";

import type { DevicePointBatchEditFormData } from "./o-device-point-batch-edit.schema";
import type { DevicePointBatch } from "@/types";

import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { cn } from "@/lib/utils";

interface Props {
  points: DevicePointBatch[];
}

export const ODevicePointBatchEditTable = ({ points }: Props) => {
  const { t } = useTranslation("device-batch");
  const { indexMap } = useDevicePointBatchEditContext();
  const { control } = useFormContext<DevicePointBatchEditFormData>();

  // Watch deleteChecked for all rows in this tab to drive row styling
  const deleteCheckedValues = useWatch({
    control,
    name: points.map((p) => `points.${indexMap[p.deviceDataId]}.deleteChecked` as const),
  }) as boolean[];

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
      getRowClassName={(row) => {
        const localIndex = points.findIndex((p) => p.deviceDataId === row.original.deviceDataId);
        return cn(deleteCheckedValues[localIndex] && "opacity-50 line-through");
      }}
    />
  );
};
