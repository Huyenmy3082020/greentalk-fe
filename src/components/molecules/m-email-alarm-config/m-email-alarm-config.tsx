import React from "react";
import { useTranslation } from "react-i18next";

import type { EmailAlarmConfig } from "@/types";

import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { MAlarmDaySelect } from "@/components/molecules/m-alarm-day-select";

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
        classnames={{ label: "bg-background-secondary" }}
      />

      {/* Time + Day row */}
      <div className="flex gap-4 items-end">
        <div className="flex gap-2 items-end">
          <ASelect
            label={t("alarmSettings.emailSection.startTime")}
            value={config.startTime}
            onChange={(value: string) => onChange({ ...config, startTime: value })}
            options={TIME_OPTIONS}
            size="xl"
            className={
              "w-[134px] bg-background-secondary " +
              "[&_[data-slot=select-value]]:w-full [&_[data-slot=select-value]]:justify-center [&_[data-slot=select-value]]:text-center"
            }
            classNames={{ label: "bg-background-secondary" }}
          />
          <span className="w-4 h-10 flex items-center justify-center text-gray-400 text-base leading-5">
            ～
          </span>
          <ASelect
            label={t("alarmSettings.emailSection.endTime")}
            value={config.endTime}
            onChange={(value: string) => onChange({ ...config, endTime: value })}
            options={TIME_OPTIONS}
            size="xl"
            className={
              "w-[134px] bg-background-secondary " +
              "[&_[data-slot=select-value]]:w-full [&_[data-slot=select-value]]:justify-center [&_[data-slot=select-value]]:text-center"
            }
            classNames={{ label: "bg-background-secondary" }}
          />
        </div>

        <div className="flex-1">
          <MAlarmDaySelect
            label={t("alarmSettings.emailSection.days")}
            options={dayOptions}
            selected={selectedDays}
            onChange={(values) =>
              onChange({
                ...config,
                daysOfWeek: values.map((v) => parseInt(v, 10)),
              })
            }
          />
        </div>
      </div>
    </div>
  );
};
