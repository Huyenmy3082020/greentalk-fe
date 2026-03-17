import React, { type Dispatch, type SetStateAction } from "react";
import { useTranslation } from "react-i18next";

import { getPointConnectColumns } from "./o-group-point-connect-column";
import { OGroupPointConnectFilter } from "./o-group-point-connect-filter";

import type { GroupPointResponse, PointRegisterListParams } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { Body1 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks/use-table";
import { notification } from "@/lib/notification";

interface OGroupPointConnectTableSelectProps {
  data: GroupPointResponse[];
  isLoading: boolean;
  onAdd: (rows: GroupPointResponse[]) => void;
  setFilter: Dispatch<SetStateAction<PointRegisterListParams>>;
}
export const OGroupPointConnectTableSelect = ({
  data,
  isLoading,
  onAdd,
  setFilter,
}: OGroupPointConnectTableSelectProps) => {
  const { t } = useTranslation("point-group");

  const columns = React.useMemo<ColumnDef<GroupPointResponse>[]>(
    () => getPointConnectColumns({ t }),
    [t],
  );
  const { table } = useTable<GroupPointResponse>({
    data,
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
      sort: "point-group-edit-select",
    },
  });
  const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original);
  const handleRegisterPoint = () => {
    if (!selectedRows.length) {
      notification.warning(t("validation.selectPointsEmpty"));
      return;
    }
    onAdd(selectedRows);
    table.resetRowSelection();
  };
  return (
    <div className="space-y-4">
      <div className="min-h-[40px]">
        <Body1 className="font-semibold mb-4">{t("groupConnect.pointGroupSelect")}</Body1>

        <OGroupPointConnectFilter setFilter={setFilter} />
      </div>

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
        <AButton className="w-[154px] mr-0" onClick={handleRegisterPoint}>
          {t("groupConnect.add")}
        </AButton>
      </div>
    </div>
  );
};
