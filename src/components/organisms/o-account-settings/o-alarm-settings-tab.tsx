"use client";

import { Controller, useFieldArray, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { AccountSettingsFormData } from "./o-account-settings-schema";

import { ASwitch } from "@/components/atoms/a-switch";
import { Body2 } from "@/components/atoms/a-typography";
import { MEmailAlarmConfig } from "@/components/molecules/m-email-alarm-config";

interface OAlarmSettingsTabProps {
  form: UseFormReturn<AccountSettingsFormData>;
}

export const OAlarmSettingsTab = ({ form }: OAlarmSettingsTabProps) => {
  const { t } = useTranslation("account");

  const { fields } = useFieldArray({
    control: form.control,
    name: "emailConfigs",
  });

  return (
    <div className="py-8 flex flex-col gap-6">
      {/* Toggle row */}
      <div className="flex items-center gap-2">
        <Body2 className="text-gray-400">{t("alarmSettings.popupToggle")}</Body2>
        <Controller
          name="popupEnabled"
          control={form.control}
          render={({ field }) => (
            <ASwitch
              checked={field.value}
              onCheckedChange={field.onChange}
              className={`
                h-5 w-[33px] border border-primary bg-white
                data-[state=checked]:bg-white data-[state=unchecked]:bg-white
                [&_[data-slot=switch-thumb]]:bg-primary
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
          <Controller
            key={field.id}
            name={`emailConfigs.${index}`}
            control={form.control}
            render={({ field: emailField, fieldState }) => (
              <MEmailAlarmConfig
                title={t(`alarmSettings.emailSection.title${index + 1}`)}
                config={emailField.value}
                onChange={emailField.onChange}
                number={index + 1}
                error={fieldState.error?.message}
              />
            )}
          />
        ))}
      </div>
    </div>
  );
};
