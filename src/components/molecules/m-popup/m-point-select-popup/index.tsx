import { useTranslation } from "react-i18next";

import { MPointSelectedTable } from "./m-point-selected-table";
import { MPointUnSelectedTable } from "./m-point-un-selected-table";

import type { MPointSelectPopupProps } from "./types";

import { AButton } from "@/components/atoms/a-button";
import { ADialog } from "@/components/atoms/a-dialog";
import { cn } from "@/lib/utils";

export const MPointSelectPopup = ({
  open,
  className,
  onOpenChange,
  ...props
}: MPointSelectPopupProps) => {
  const { t } = useTranslation("point-select-popup");
  return (
    <ADialog
      open={open}
      title={t("title")}
      onOpenChange={onOpenChange}
      confirmText={t("selectionFinished")}
      className={cn(
        "max-w-[calc(100%-32px)] sm:max-w-[min(90vw,1214px)] max-h-[calc(100vh-32px)] overflow-auto",
        className,
      )}
      trigger={<AButton>{t("button.pointSelection", { ns: "common" })}</AButton>}
      {...props}
    >
      <div className="flex gap-4 max-sm:flex-col">
        <MPointSelectedTable />
        <MPointUnSelectedTable />
      </div>
    </ADialog>
  );
};
