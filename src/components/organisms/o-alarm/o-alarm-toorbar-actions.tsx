import { Download } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { AButton, AButtonFilter } from "@/components/atoms/a-button";
import { ADatePicker } from "@/components/atoms/a-date-picker";

interface OAlarmToolbarActionsProps {
  openFilter: boolean;
  onOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
}
export const OAlarmToolbarActions = ({ openFilter, onOpenFilter }: OAlarmToolbarActionsProps) => {
  const { t } = useTranslation("alarm");
  return (
    <div className="flex w-full items-end gap-4 p-1">
      <div className="flex items-end gap-2">
        <ADatePicker label={t("startDate")} selected={new Date()} onSelect={() => {}} />
        <span className="w-4 h-10 flex items-center justify-center text-gray-400 text-base leading-5">
          ～
        </span>
        <ADatePicker label={t("endDate")} selected={new Date()} onSelect={() => {}} />
        <AButton>{t("search")}</AButton>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <AButtonFilter open={openFilter} onClick={() => onOpenFilter((prev) => !prev)} />
        <AButton iconLeft={<Download className="size-4" />}>{t("export")}</AButton>
      </div>
    </div>
  );
};
