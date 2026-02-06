import { Timer } from "lucide-react";
import { useState } from "react";

import { CustomRadio } from "./custom-radio";

import { ADatePicker } from "@/components/atoms/a-date-picker";
import { ADialog } from "@/components/atoms/a-dialog";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { ASwitch } from "@/components/atoms/a-switch";
import { H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Separator } from "@/components/ui/separator";

interface ComparisonDate {
  id: string;
  label: string;
  selectionType: "previous" | "specified";
  dateOption: string;
  specifiedDate: string;
  enabled: boolean;
}
interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
export const ActualChartComparisonDates = ({ open, onOpenChange }: Props) => {
  const [currentDate] = useState("2025-12-22");
  const [comparisonDates, setComparisonDates] = useState<ComparisonDate[]>([
    {
      id: "date1",
      label: "比較日1",
      selectionType: "previous",
      dateOption: "前日(2025-12-21)",
      specifiedDate: "2025-12-21",
      enabled: true,
    },
    {
      id: "date2",
      label: "比較日2",
      selectionType: "specified",
      dateOption: "前日(2025-12-21)",
      specifiedDate: "2025-12-21",
      enabled: true,
    },
    {
      id: "date3",
      label: "比較日3",
      selectionType: "specified",
      dateOption: "前日(2025-12-21)",
      specifiedDate: "2025-12-21",
      enabled: true,
    },
    {
      id: "date4",
      label: "比較日4",
      selectionType: "specified",
      dateOption: "前日(2025-12-21)",
      specifiedDate: "2025-12-21",
      enabled: true,
    },
    {
      id: "date5",
      label: "比較日5",
      selectionType: "previous",
      dateOption: "前日(2025-12-21)",
      specifiedDate: "2025-12-21",
      enabled: false,
    },
  ]);

  const dateOption: ASelectOption[] = [
    {
      value: "date-00",
      label: "表示しない",
    },
    {
      value: "date-01",
      label: "前日(2026-02-05)",
    },
    {
      value: "date-02",
      label: "１週間前(2026-02-05)",
    },
    {
      value: "date-03",
      label: "１ヶ月前(2026-02-05)",
    },
    {
      value: "date-03",
      label: "３か月前(2026-02-05)",
    },
    {
      value: "date-04",
      label: "１年前(2026-02-05)",
    },
  ];

  const updateComparisonDate = (id: string, updates: Partial<ComparisonDate>) => {
    setComparisonDates((dates) =>
      dates.map((date) => (date.id === id ? { ...date, ...updates } : date)),
    );
  };

  const handleSubmit = () => {
    console.log("Selected dates:", comparisonDates);
    onOpenChange(false);
  };

  return (
    <ADialog
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={handleSubmit}
      onCancel={() => onOpenChange(false)}
      className="max-h-[90vh] overflow-y-auto p-6 sm:max-w-4xl gap-4"
      header={
        <div className="flex items-center justify-between">
          <H6>比較日時選択</H6>
          <div className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-[#9ca3af]" />
            <Subtitle1>日本：{currentDate}</Subtitle1>
          </div>
        </div>
      }
    >
      <div className="space-y-2">
        {comparisonDates.map((date) => (
          <div key={date.id} className="bg-slate-50 rounded-md p-4">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-sm font-medium leading-5 tracking-[1.25px]">{date.label}</h3>
              <ASwitch
                size="sm"
                checked={date.enabled}
                onCheckedChange={(enabled) => updateComparisonDate(date.id, { enabled })}
              />
            </div>

            {date.enabled && (
              <div className="flex gap-8 items-start">
                {/* Left Column - Period Selection */}
                <div className="flex-1 flex gap-4 items-center">
                  <div className="w-[18px] h-[18px] shrink-0">
                    <CustomRadio
                      checked={date.selectionType === "previous"}
                      onClick={() => updateComparisonDate(date.id, { selectionType: "previous" })}
                    />
                  </div>
                  <ASelect
                    label="候補日選択"
                    value={date.dateOption}
                    onChange={(value: string) =>
                      updateComparisonDate(date.id, { dateOption: value })
                    }
                    disabled={date.selectionType !== "previous"}
                    options={dateOption}
                    className="bg-white"
                    classNames={{
                      label: "bg-slate-50",
                    }}
                  />
                </div>
                <Separator orientation="vertical" className="w-px h-12! bg-gray-200 mt-2" />

                {/* Right Column - Specified Date */}
                <div className="flex-1 flex gap-4 items-center">
                  <div className="w-[18px] h-[18px] shrink-0 ">
                    <CustomRadio
                      checked={date.selectionType === "specified"}
                      onClick={() => updateComparisonDate(date.id, { selectionType: "specified" })}
                    />
                  </div>
                  <ADatePicker
                    disabled={date.selectionType !== "specified"}
                    label="指定日"
                    selected={new Date()}
                    onSelect={() => {}}
                    className="h-11 w-full"
                    classNames={{
                      label: "bg-slate-50",
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </ADialog>
  );
};
