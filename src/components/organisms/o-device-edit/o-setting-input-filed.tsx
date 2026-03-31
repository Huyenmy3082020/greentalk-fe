import React, { useState } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";

import type { DeviceEditFormData } from "./o-device-edit-schema";
import type { DeviceSettingItem } from "@/types";

import { AField } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";

export const OSettingInputField = ({
  setting,
  form,
  t,
  resetKey,
}: {
  setting: Partial<DeviceSettingItem>;
  form: UseFormReturn<DeviceEditFormData>;
  t: (key: string) => string;
  resetKey?: string | number;
}) => {
  const [isClearedByReset, setIsClearedByReset] = useState(false);

  React.useEffect(() => {
    setIsClearedByReset(true);
  }, [resetKey]);

  return (
    <Controller
      name={`settings.${String(setting.devicePropertyId)}`}
      control={form.control}
      defaultValue={setting.devicePropertyValue ?? ""}
      render={({ field }) => {
        const value = field.value ?? "";
        const fieldKey = String(setting.devicePropertyId);

        const isDirty = form.formState.dirtyFields?.settings?.[fieldKey];
        const isSubmitted = form.formState.isSubmitted || form.formState.submitCount > 0;

        const shouldShowError = !isClearedByReset && (isDirty || isSubmitted);

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
          setIsClearedByReset(false);
          field.onChange(e);
        };

        let error = "";

        if (shouldShowError) {
          if (!value || value.trim() === "") {
            error = `${setting.devicePropertyName} ${t("form.validation.settingRequired")}`;
          } else if (value.length > 36) {
            error = `${setting.devicePropertyName} ${t("form.validation.settingMax")}`;
          } else if (setting.valueReg) {
            const regex = new RegExp(setting.valueReg);
            if (!regex.test(value)) {
              error = `${setting.devicePropertyName} ${t("form.validation.settingInvalidFormat")}`;
            }
          }
        }

        return (
          <AField data-invalid={!!error}>
            <AInput
              {...field}
              value={value}
              onChange={handleChange}
              id={`setting-${setting.devicePropertyId}`}
              name={`setting-${setting.devicePropertyId}`}
              label={`${setting.devicePropertyId} . ${setting.devicePropertyName}`}
              placeholder={setting.devicePropertyName}
              required
              aria-invalid={!!error}
              classNames={{
                label: "bg-white",
              }}
            />
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </AField>
        );
      }}
    />
  );
};
