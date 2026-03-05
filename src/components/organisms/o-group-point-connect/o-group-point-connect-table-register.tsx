import React from "react";
import { useTranslation } from "react-i18next";

import { getPointConnectColumns } from "./o-group-point-connect-column";

import type { PointTableRow } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks/use-table";

interface OGroupPointConnectTableRegisterProps {
  data: PointTableRow[];
  isLoading: boolean;
  onRemove: (row: PointTableRow) => void;
}

export const OGroupPointConnectTableRegister = ({
  data,
  isLoading,
  onRemove,
}: OGroupPointConnectTableRegisterProps) => {
  const { t } = useTranslation("point-group");

  const columns = React.useMemo<ColumnDef<PointTableRow>[]>(
    () => getPointConnectColumns({ t, mode: "register", onAction: onRemove }),
    [t, onRemove],
  );

  const { table } = useTable<PointTableRow>({
    data: data,
    columns,
    pageCount: 1,
    getRowId: (row) => row.pointId,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 80,
      maxSize: 800,
    },
  });

  return (
    <div className="space-y-4">
      <div className="min-h-[40px]">
        <Subtitle1 className="font-semibold mb-2">{t("labels.pointGroupRegister")}</Subtitle1>

        <Subtitle1 className="text-muted-foreground  mt-10">
          {t("labels.descriptionPointGroupRegister")}
        </Subtitle1>
      </div>

      {/* Table */}
      <ATable table={table} withPagination={false} isLoading={isLoading} />
    </div>
  );
};
