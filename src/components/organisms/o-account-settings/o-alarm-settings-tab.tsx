import { Controller, useFieldArray, type FieldValues, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { AlarmSettingsFormData } from "./o-account-settings-schema";

import { ASwitch } from "@/components/atoms/a-switch";
import { Body2 } from "@/components/atoms/a-typography";
import { MEmailAlarmConfig } from "@/components/molecules/m-email-alarm-config";

interface OAlarmSettingsTabProps<T extends FieldValues> {
  form: UseFormReturn<T>;
}

export const OAlarmSettingsTab = <T extends AlarmSettingsFormData>({
  form,
}: OAlarmSettingsTabProps<T>) => {
  const { t } = useTranslation("account");

  const { fields } = useFieldArray({
    control: form.control,
    name: "emailConfigs" as any, // Cast required due to generic path limitation
  });

  return (
    <div className="py-8 flex flex-col gap-6">
      {/* Toggle row */}
      <div className="flex items-center gap-2">
        <Body2 className="text-foreground">{t("alarmSettings.popupToggle")}</Body2>
        <Controller
          name={"popupEnabled" as any}
          control={form.control}
          render={({ field }) => (
            <ASwitch
              checked={field.value}
              onCheckedChange={field.onChange}
              className={`
                h-5 w-[33px] border
                data-[state=unchecked]:bg-white data-[state=unchecked]:border-input
                data-[state=checked]:bg-white data-[state=checked]:border-primary
                [&_[data-slot=switch-thumb]]:data-[state=unchecked]:bg-gray-300
                [&_[data-slot=switch-thumb]]:data-[state=checked]:bg-primary
                [&_[data-slot=switch-thumb]]:size-4
                [&_[data-slot=switch-thumb]]:data-[state=checked]:translate-x-[13px]
                [&_[data-slot=switch-thumb]]:data-[state=unchecked]:translate-x-[1px]
              `}
            />
          )}
        />
      </div>

      {/* Email blocks */}
      <div className="flex flex-col gap-8">
        {fields.map((field, index) => (
          <MEmailAlarmConfig
            key={field.id}
            title={t(`alarmSettings.emailSection.title${index + 1}`)}
            control={form.control}
            index={index}
          />
        ))}
      </div>
    </div>
  );
};
