import { PlusIcon, X } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { ODeletePointDialog } from "./o-delete-point-dialog";

import type { PointInfo } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface Props {
  table: Table<PointInfo>;
  openFilter: boolean;
  setOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
}

export const OPointInfoToolbarActions = ({ table, openFilter, setOpenFilter }: Props) => {
  const { t } = useTranslation("point-info");
  const [openDelete, setOpenDelete] = React.useState(false);

  const selectedRows = table.getFilteredSelectedRowModel().rows.length;

  const selectedPoint = table.getFilteredSelectedRowModel().rows.map((row) => row.original);

  const onOpenDelete = () => {
    setOpenDelete(true);
  };

  const onCloseDelete = () => {
    setOpenDelete(false);
  };

  const onOpenFilter = () => {
    setOpenFilter((prev) => !prev);
  };

  return (
    <>
      <div className="flex items-center gap-2">
        {/* Delete Button - Only show when items are selected */}
        {selectedRows > 0 && (
          <AButton
            variant="outline"
            className={cn("gap-2 text-red-500 border-red-500", "hover:text-red-500")}
            onClick={onOpenDelete}
          >
            {t("deleteSelected", { count: selectedRows })}
            <Separator orientation="vertical" className="bg-red-500" />
            <X className="h-4 w-4" />
          </AButton>
        )}

        {/* Filter Button */}
        <AButton
          variant={"outline"}
          className={cn("border-gray-600", {
            "bg-primary text-white border-primary": openFilter,
          })}
          onClick={() => onOpenFilter()}
        >
          {t("filter")}
        </AButton>

        {/* Add New Button */}
        <AButton iconLeft={<PlusIcon />}>{t("newRegistration")}</AButton>
      </div>

      {/* Delete Confirmation Dialog */}
      <ODeletePointDialog
        open={openDelete}
        points={selectedPoint}
        onSuccess={() => table.toggleAllRowsSelected(false)}
        onOpenChange={onCloseDelete}
      />
    </>
  );
};
