import { useTranslation } from "react-i18next";

import { MPointSelectedTable } from "./m-point-selected-table";
import { MPointUnSelectedTable } from "./m-point-un-selected-table";

import type { MPointSelectPopupProps } from "./types";

import { ADialog } from "@/components/atoms/a-dialog";

export const MPointSelectPopup = ({ open, onOpenChange }: MPointSelectPopupProps) => {
  const { t } = useTranslation("point-select-popup");
  return (
    <ADialog
      open={open}
      title={t("title")}
      onOpenChange={onOpenChange}
      confirmText={t("selectionFinished")}
      className="max-w-[calc(100%-32px)] sm:max-w-[min(90vw,1214px)] max-h-[calc(100vh-32px)] overflow-auto"
    >
      <div className="flex gap-4 max-sm:flex-col">
        <MPointSelectedTable />
        <MPointUnSelectedTable />
      </div>
    </ADialog>
  );
};
