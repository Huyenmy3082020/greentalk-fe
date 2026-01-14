import { PlusIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { DeviceList } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButton, AButtonDeleteRows, AButtonFilter } from "@/components/atoms/a-button";
import { ATableToolbar } from "@/components/atoms/a-table";

interface ODeviceToolbarActionsProps {
  table: Table<DeviceList>;
  selectedRows: number;
  showFilter: boolean;
  onToggleFilter: () => void;
  onClickDelete: () => void;
  onClickCreate?: () => void;
}

export const ODeviceToolbarActions = ({
  table,
  selectedRows,
  showFilter,
  onToggleFilter,
  onClickDelete,
  onClickCreate,
}: ODeviceToolbarActionsProps) => {
  const { t } = useTranslation("device");

  return (
    <ATableToolbar table={table} className="flex items-center gap-2">
      {selectedRows > 0 && (
        <AButtonDeleteRows selectedRows={selectedRows} onDelete={onClickDelete} />
      )}

      <AButtonFilter open={showFilter} onClick={onToggleFilter} />

      <AButton iconLeft={<PlusIcon />} onClick={onClickCreate}>
        {t("newRegistration")}
      </AButton>
    </ATableToolbar>
  );
};
