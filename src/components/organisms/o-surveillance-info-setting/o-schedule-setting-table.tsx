import { Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { Body2 } from "@/components/atoms/a-typography";
import {
  isScheduleRow,
  useSurveillanceInfoSettingStore,
} from "@/stores/surveillance-info-setting.store";

export const OScheduleSettingTable = () => {
  const { t } = useTranslation("surveillance-info-setting");
  const rows = useSurveillanceInfoSettingStore((s) => s.rows);
  const selectedRowIds = useSurveillanceInfoSettingStore((s) => s.selectedRowIds);
  const toggleRowSelection = useSurveillanceInfoSettingStore((s) => s.toggleRowSelection);
  const toggleSelectAll = useSurveillanceInfoSettingStore((s) => s.toggleSelectAll);
  const removeRows = useSurveillanceInfoSettingStore((s) => s.removeRows);

  const scheduleRows = rows.filter(isScheduleRow);
  const allSelected = scheduleRows.length > 0 && selectedRowIds.length === scheduleRows.length;

  return (
    <div className="flex-1 bg-white border border-slate-200 rounded-md overflow-hidden flex flex-col">
      {/* Table Header */}
      <div className="flex bg-slate-100 py-3 px-4 border-b border-slate-200">
        <div className="w-10">
          <ACheckbox checked={allSelected} onCheckedChange={toggleSelectAll} />
        </div>
        <div className="w-48 text-sm font-bold text-slate-700">{t("table.time")}</div>
        <div className="flex-1 grid grid-cols-3 gap-2">
          <div className="text-sm font-bold text-slate-700 whitespace-pre-line leading-tight">
            {t("table.schedule.inTimeAction")}
          </div>
          <div className="text-sm font-bold text-slate-700 whitespace-pre-line leading-tight">
            {t("table.schedule.endTimeAction")}
          </div>
          <div className="text-sm font-bold text-slate-700">{t("table.schedule.limitTime")}</div>
        </div>
        <div className="w-10" />
      </div>

      {/* Table Body */}
      <div className="flex-1 overflow-y-auto">
        {scheduleRows.map((row) => (
          <div
            key={row.id}
            className="flex items-center py-4 px-4 border-b border-slate-100 hover:bg-slate-50 relative group"
          >
            <div className="w-10">
              <ACheckbox
                checked={selectedRowIds.includes(row.id)}
                onCheckedChange={() => toggleRowSelection(row.id)}
              />
            </div>

            <div className="w-48">
              <Body2 className="text-slate-800 font-medium">
                {row.startHour}
                {t("time.hour")}
                {row.startMinute}
                {t("time.minute")}〜{row.endHour}
                {t("time.hour")}
                {row.endMinute}
                {t("time.minute")}
              </Body2>
            </div>

            <div className="flex-1 grid grid-cols-3 gap-2">
              <Body2 className="text-slate-800">{row.inTimeAction}</Body2>
              <Body2 className="text-slate-800">{row.endTimeAction}</Body2>
              <Body2 className="text-slate-800">
                {row.continuousLimitTime}
                {t("panel.schedule.minute")}
              </Body2>
            </div>

            <div className="w-10 flex justify-end">
              <AButton
                variant="ghost"
                size="icon"
                className="text-red-500 hover:text-red-600 hover:bg-red-50 w-8 h-8"
                onClick={() => removeRows([row.id])}
              >
                <Trash2 className="w-4 h-4" />
              </AButton>
            </div>
          </div>
        ))}
      </div>

      {/* Table Footer */}
      <div className="p-4 flex justify-end gap-x-4 border-t border-slate-200 bg-white">
        <AButton
          variant="outline"
          className="text-red-500 border-red-200 hover:bg-red-50 min-w-[100px]"
          disabled={selectedRowIds.length === 0}
          onClick={() => removeRows(selectedRowIds)}
        >
          {t("button.delete", { count: selectedRowIds.length })}
        </AButton>
        <AButton className="bg-green-600 hover:bg-green-700 text-white min-w-[100px]">
          {t("button.edit")}
        </AButton>
      </div>
    </div>
  );
};
