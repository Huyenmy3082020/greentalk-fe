import * as React from "react";
import { useTranslation } from "react-i18next";

import { getOPointGroupColumns } from "./o-point-group-edit-column";

import type { PointGroupPoint } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";

interface Props {
  data: PointGroupPoint[];
  isLoading: boolean;
}

export const OPointGroupTable = ({ data, isLoading }: Props) => {
  const { t } = useTranslation("point-group");

  const columns = React.useMemo<ColumnDef<PointGroupPoint>[]>(
    () => getOPointGroupColumns({ t }),
    [t],
  );

  const { table } = useTable<PointGroupPoint>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row, index) => String(row.pointId ?? `${row.pointName}-${index}`),
    shallow: false,
    clearOnDefault: true,
    enableRowSelection: true,
  });
  return <ATable table={table} isLoading={isLoading} />;
};
