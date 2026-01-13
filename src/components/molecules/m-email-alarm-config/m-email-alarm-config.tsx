import { CalendarDays } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { MSelectHour } from "../m-select-hour";

import type { EmailAlarmConfig } from "@/types";

import { AInput } from "@/components/atoms/a-input";
import { AMultiSelect } from "@/components/atoms/a-multi-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { cn } from "@/lib/utils";

interface MEmailAlarmConfigProps {
  title: string;
  config: EmailAlarmConfig;
  onChange: (config: EmailAlarmConfig) => void;
  number: number;
}

// Generate time options from 00:00 to 23:45 in 15-minute intervals
const generateTimeOptions = () => {
  const options: { value: string; label: string }[] = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      const timeStr = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
      options.push({ value: timeStr, label: timeStr });
    }
  }
  return options;
};

const TIME_OPTIONS = generateTimeOptions();

export const MEmailAlarmConfig = ({ title, config, onChange, number }: MEmailAlarmConfigProps) => {
  const { t } = useTranslation("account");
  console.log(number);

  const dayOptions = React.useMemo(
    () => [
      { value: "1", label: t("days.monday") },
      { value: "2", label: t("days.tuesday") },
      { value: "3", label: t("days.wednesday") },
      { value: "4", label: t("days.thursday") },
      { value: "5", label: t("days.friday") },
      { value: "6", label: t("days.saturday") },
      { value: "0", label: t("days.sunday") },
    ],
    [t],
  );

  const selectedDays = React.useMemo(() => config.daysOfWeek.map(String), [config.daysOfWeek]);

  return (
    <div className="flex flex-col gap-4">
      {/* Section Title with Green Dot */}
      <div className="flex items-center gap-2">
        <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
        <Subtitle1 className="text-gray-900">{title}</Subtitle1>
      </div>

      {/* Email Address (floating label inside input) */}
      <AInput
        type="email"
        value={config.email}
        onChange={(e) => onChange({ ...config, email: e.target.value })}
        placeholder={t("alarmSettings.emailSection.emailPlaceholder")}
        label={t("alarmSettings.emailSection.emailLabel")}
        variant="xl"
        className="bg-background-secondary"
      />

      {/* Time + Day row */}
      <div className="flex gap-4 items-end">
        <div className="flex gap-2 items-end">
          <MSelectHour
            label={t("alarmSettings.emailSection.startTime")}
            value={config.startTime}
            onChange={(value) => onChange({ ...config, startTime: value })}
            options={TIME_OPTIONS}
            size="xl"
            className="w-[134px] bg-background-secondary"
            classNames={{ label: "bg-background-secondary" }}
          />
          <span className="w-4 h-10 flex items-center justify-center text-gray-400 text-base leading-5">
            ～
          </span>
          <MSelectHour
            label={t("alarmSettings.emailSection.endTime")}
            value={config.endTime}
            onChange={(value) => onChange({ ...config, endTime: value })}
            options={TIME_OPTIONS}
            size="xl"
            className="w-[134px] bg-background-secondary"
            classNames={{ label: "bg-background-secondary" }}
          />
        </div>

        <div className="flex-1">
          <AMultiSelect
            label={t("alarmSettings.emailSection.days")}
            selected={selectedDays}
            onChange={(values) =>
              onChange({
                ...config,
                daysOfWeek: values.map((v) => parseInt(v, 10)),
              })
            }
            showSearch={false}
            options={dayOptions}
            size="xl"
            className="w-full bg-background-secondary"
            classNames={{ label: "bg-background-secondary" }}
            icon={
              <CalendarDays
                className={cn(
                  "size-6 shrink-0 text-muted-foreground",
                  "group-has-[[data-state=open]]:text-primary",
                )}
              />
            }
          />
        </div>
      </div>
    </div>
  );
};
