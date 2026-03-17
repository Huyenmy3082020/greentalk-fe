import { useTranslation } from "react-i18next";

import { VALUE_SWITCH_REPORT } from "./o-daily-report-default";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { DailyReportExportValue } from "@/types";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { ASwitch, ASwitchWrapper } from "@/components/atoms/a-switch";
import { cn } from "@/lib/utils";

type ReportUnitCardProps = {
  comparisonOptions: ASelectOption[];
  valueExport: DailyReportExportValue;
  setValueExport: React.Dispatch<React.SetStateAction<DailyReportExportValue>>;
  switchName: keyof DailyReportExportValue;
  selectName: keyof DailyReportExportValue;
  checkboxName: keyof DailyReportExportValue;
  checkboxLabel: string;
  switchLabel: string;
};

export const ReportUnitCard = ({
  comparisonOptions,
  valueExport,
  setValueExport,
  switchName,
  selectName,
  checkboxName,
  checkboxLabel,
  switchLabel,
}: ReportUnitCardProps) => {
  const { t } = useTranslation(["daily-report", "common"]);

  const handleToggleChange = (checked: boolean) => {
    setValueExport((prev) => ({
      ...prev,
      [switchName]: checked ? VALUE_SWITCH_REPORT.ON : VALUE_SWITCH_REPORT.OFF,
    }));
  };

  const handleComparisonChange = (value: unknown) => {
    setValueExport((prev) => ({
      ...prev,
      [selectName]: value as unknown,
    }));
  };

  const handleOutputMaxMinChange = (checked: boolean) => {
    setValueExport((prev) => ({
      ...prev,
      [checkboxName]: checked,
    }));
  };
  const isSwitchOn = valueExport[switchName] === VALUE_SWITCH_REPORT.ON;
  return (
    <div
      className={cn(
        "space-y-4 rounded-md border  px-4 pt-2 pb-4 ",
        isSwitchOn ? " border-primary bg-green-50" : " border-gray-300 bg-gray-50",
      )}
    >
      <div className="flex items-center pb-2 justify-between">
        <span className="font-medium text-foreground">{switchLabel}</span>
        <ASwitchWrapper className="gap-2">
          <ASwitch
            checked={Boolean(valueExport[switchName] === VALUE_SWITCH_REPORT.ON ? true : false)}
            onCheckedChange={handleToggleChange}
            size="sm"
            aria-label={switchLabel}
          />
        </ASwitchWrapper>
      </div>

      <ASelect
        label={t("comparisonDate")}
        value={(valueExport[selectName] as unknown as string) ?? ""}
        onChange={handleComparisonChange}
        options={comparisonOptions}
        size="xl"
        classNames={{
          wrapper: "w-full",
          label: isSwitchOn ? "  bg-green-50" : " bg-gray-50",
        }}
        clearable={false}
        disabled={!isSwitchOn}
      />
      <div className={cn("w-full h-px", isSwitchOn ? "bg-white " : "bg-gray-200")} />
      <ACheckbox
        className={"w-5 h-5"}
        checked={Boolean(valueExport[checkboxName])}
        onCheckedChange={handleOutputMaxMinChange}
        label={checkboxLabel}
        disabled={!isSwitchOn}
      />
    </div>
  );
};
