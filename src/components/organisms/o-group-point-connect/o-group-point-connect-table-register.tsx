import React from "react";
import { useTranslation } from "react-i18next";

import { getPointConnectColumns } from "./o-group-point-connect-column";

import type { GroupPointResponse } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks/use-table";

interface OGroupPointConnectTableRegisterProps {
  data: GroupPointResponse[];
  isLoading: boolean;
  onRemove: (row: GroupPointResponse) => void;
}

export const OGroupPointConnectTableRegister = ({
  data,
  isLoading,
  onRemove,
}: OGroupPointConnectTableRegisterProps) => {
  const { t } = useTranslation("point-group");

  const columns = React.useMemo<ColumnDef<GroupPointResponse>[]>(
    () => getPointConnectColumns({ t, mode: "register", onAction: onRemove }),
    [t, onRemove],
  );

  const { table } = useTable<GroupPointResponse>({
    data: data,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.pointId),
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 80,
      maxSize: 800,
    },
  });

  return (
    <div className="space-y-8">
      <Subtitle1 className="font-semibold">{t("groupConnect.pointGroupRegister")}</Subtitle1>

      <Subtitle1 className="text-secondary-foreground ">
        {t("groupConnect.descriptionPointGroupRegister")} : {data?.length}
      </Subtitle1>

      {/* Table */}
      <ATable
        classNames={{
          wrapper: "**:data-[slot=table-container]:max-h-[350px]",
        }}
        table={table}
        withPagination={false}
        isLoading={isLoading}
      />
    </div>
  );
};
