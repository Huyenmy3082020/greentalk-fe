import React from "react";
import { useTranslation } from "react-i18next";

import { getPointConnectColumns } from "./o-group-point-connect-column";

import type { GroupPointResponse } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks/use-table";
import { notification } from "@/lib/notification";
import { cn } from "@/lib/utils";

interface OGroupPointConnectTableRegisterProps {
  data: GroupPointResponse[];
  isLoading: boolean;
  onRemove: (row: GroupPointResponse[]) => void;
}

export const OGroupPointConnectTableRegister = ({
  data,
  isLoading,
  onRemove,
}: OGroupPointConnectTableRegisterProps) => {
  const { t } = useTranslation("point-group");

  const columns = React.useMemo<ColumnDef<GroupPointResponse>[]>(
    () => getPointConnectColumns({ t }),
    [t],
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
    throttleMs: Infinity,
    queryKeys: {
      sort: "point-group-edit-register",
    },
  });
  const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original);

  const handleRemotePoint = () => {
    if (!selectedRows.length) {
      notification.warning(t("validation.selectPointsEmpty"));
      return;
    }
    onRemove(selectedRows);
    table.resetRowSelection();
  };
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
      <div className="flex justify-end">
        <AButton
          className={cn(
            "gap-2 text-red-500 border-red-500",
            "hover:text-white hover:bg-red-500 w-[92px]",
          )}
          variant={"outline"}
          onClick={handleRemotePoint}
        >
          {t("groupConnect.exclude")}
        </AButton>
      </div>
    </div>
  );
};
