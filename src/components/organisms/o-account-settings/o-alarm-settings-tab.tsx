import { Asterisk } from "lucide-react";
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
    <div className="py-6 flex flex-col gap-6">
      {/* Toggle row */}
      <div className="flex items-center gap-2">
        <Asterisk className="size-4 text-red-500 bg-inherit" />
        <Body2 className="text-foreground">{t("alarmSettings.popupToggle")}</Body2>
        <Controller
          name={"popupEnabled" as any}
          control={form.control}
          render={({ field }) => (
            <ASwitch
              id="popupEnabled"
              name={field.name}
              checked={field.value}
              size="sm"
              onCheckedChange={field.onChange}
              className={`
                border border-primary bg-white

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
