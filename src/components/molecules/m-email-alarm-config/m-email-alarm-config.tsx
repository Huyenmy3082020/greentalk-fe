import { CalendarDays } from "lucide-react";
import React from "react";
import { Controller, type Control } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { MSelectHour } from "../m-select-hour";

import type { AlarmSettingsFormData } from "@/components/organisms/o-account-settings/o-account-settings-schema";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { AMultiSelect } from "@/components/atoms/a-multi-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { cn } from "@/lib/utils";

interface MEmailAlarmConfigProps<T extends AlarmSettingsFormData> {
  title: string;
  control: Control<T>;
  index: number;
}

export const MEmailAlarmConfig = <T extends AlarmSettingsFormData>({
  title,
  control,
  index,
}: MEmailAlarmConfigProps<T>) => {
  const { t } = useTranslation("account");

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

  return (
    <div className="flex flex-col gap-4">
      {/* Section Title with Green Dot */}
      <div className="flex items-center gap-2">
        <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
        <Subtitle1 className="text-gray-900">{title}</Subtitle1>
      </div>

      {/* Email Address */}
      <Controller
        control={control}
        name={`emailConfigs.${index}.email` as any}
        render={({ field, fieldState }) => (
          <div className="flex flex-col">
            <AField data-invalid={fieldState.invalid} className="gap-1">
              <AInput
                {...field}
                type="email"
                placeholder={t("alarmSettings.emailSection.emailPlaceholder")}
                label={t("alarmSettings.emailSection.emailLabel")}
                variant="lg"
                classNames={{ wrapper: "pr-[1px]" }}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
            </AField>
          </div>
        )}
      />

      {/* Time + Day row */}
      <div className="flex gap-4 items-end">
        <div className="flex gap-2 items-end">
          <Controller
            control={control}
            name={`emailConfigs.${index}.startTime` as any}
            render={({ field }) => (
              <MSelectHour
                label={t("alarmSettings.emailSection.startTime")}
                value={`${String(field.value).padStart(2, "0")}:00`}
                onChange={(value: string) => {
                  const hour = parseInt(value.split(":")[0], 10);
                  field.onChange(hour);
                }}
                stepMinute={60}
                size="xl"
                className="w-[134px] bg-background-secondary"
                classNames={{ label: "bg-background-secondary" }}
              />
            )}
          />
          <span className="w-4 h-10 flex items-center justify-center text-gray-400 text-base leading-5">
            ～
          </span>
          <Controller
            control={control}
            name={`emailConfigs.${index}.endTime` as any}
            render={({ field }) => (
              <MSelectHour
                label={t("alarmSettings.emailSection.endTime")}
                value={`${String(field.value).padStart(2, "0")}:00`}
                onChange={(value: string) => {
                  const hour = parseInt(value.split(":")[0], 10);
                  field.onChange(hour);
                }}
                stepMinute={60}
                size="xl"
                className="w-[134px] bg-background-secondary text-center"
                classNames={{ label: "bg-background-secondary" }}
              />
            )}
          />
        </div>

        <div className="flex-1">
          <Controller
            control={control}
            name={`emailConfigs.${index}.daysOfWeek` as any}
            render={({ field }) => (
              <AMultiSelect
                label={t("alarmSettings.emailSection.days")}
                selected={((field.value as number[]) || []).map(String)}
                onChange={(values) => field.onChange(values.map((v) => parseInt(v, 10)))}
                showSearch={false}
                options={dayOptions}
                size="xl"
                className="w-full"
                classNames={{ label: "" }}
                maxDisplayed={7}
                icon={
                  <CalendarDays
                    className={cn(
                      "size-6 shrink-0 text-muted-foreground",
                      "group-has-[[data-state=open]]:text-primary",
                    )}
                  />
                }
              />
            )}
          />
        </div>
      </div>
    </div>
  );
};
