import * as React from "react";
import { useTranslation } from "react-i18next";

import { getOPointGroupColumns } from "./o-point-group-edit-column";

import type { PointGroupTreeData } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks/use-table";

interface Props {
  data: PointGroupTreeData[];
  isLoading: boolean;
}

export const OPointGroupTable = ({ data, isLoading }: Props) => {
  const { t } = useTranslation("point-group");

  const columns = React.useMemo<ColumnDef<PointGroupTreeData>[]>(
    () => getOPointGroupColumns({ t }),
    [t],
  );

  const { table } = useTable<PointGroupTreeData>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row, index) =>
      String(row?.groupId ? `${row?.groupId}-${index}` : `${row?.pointId}-${index}`),
    shallow: false,
    clearOnDefault: true,
    enableRowSelection: true,
  });
  return (
    <ATable
      classNames={{
        wrapper: "**:data-[slot=table-container]:max-h-[500px]",
      }}
      table={table}
      isLoading={isLoading}
    />
  );
};
