import React, { useState } from "react";
import { Controller, useWatch, type UseFormReturn } from "react-hook-form";

import { buildSafeRegex } from "./o-device-edit-hepler";

import type { DeviceEditFormData } from "./o-device-edit-schema";
import type { DeviceSettingItem } from "@/types";

import { AField } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";

export const OSettingInputField = ({
  setting,
  form,
  t,
}: {
  setting: Partial<DeviceSettingItem>;
  form: UseFormReturn<DeviceEditFormData>;
  t: (key: string) => string;
}) => {
  const [showError, setShowError] = useState(false);

  const submitCount = form.formState.submitCount;

  const watchedMakerId = useWatch({
    control: form.control,
    name: "deviceMakerId",
  });
  const watchedTypeId = useWatch({
    control: form.control,
    name: "deviceTypeId",
  });
  const watchedInfoId = useWatch({
    control: form.control,
    name: "deviceInfoId",
  });

  React.useEffect(() => {
    if (submitCount > 0) {
      setShowError(true);
    }
  }, [submitCount]);

  React.useEffect(() => {
    setShowError(false);
  }, [watchedMakerId, watchedTypeId, watchedInfoId]);

  return (
    <Controller
      name={`settings.${String(setting.devicePropertyId)}`}
      control={form.control}
      defaultValue={setting.devicePropertyValue ?? ""}
      render={({ field }) => {
        const value = field.value ?? "";

        let error = "";

        if (showError) {
          if (!value || value.trim() === "") {
            error = `${setting.devicePropertyName} ${t("form.validation.settingRequired")}`;
          } else if (value.length > 36) {
            error = `${setting.devicePropertyName} ${t("form.validation.settingMax")}`;
          } else if (setting.valueReg) {
            const regex = buildSafeRegex(setting.valueReg);
            if (regex && !regex.test(value)) {
              error = `${setting.devicePropertyName} ${t("form.validation.settingInvalidFormat")}`;
            }
          }
        }

        return (
          <AField data-invalid={!!error}>
            <AInput
              {...field}
              value={value}
              onChange={(e) => {
                field.onChange(e);

                if (!showError) {
                  setShowError(true);
                }

                form.trigger(`settings.${String(setting.devicePropertyId)}`);
              }}
              id={`setting-${setting.devicePropertyId}`}
              name={`setting-${setting.devicePropertyId}`}
              label={`${setting.devicePropertyId}. ${setting.devicePropertyName}`}
              placeholder={setting.devicePropertyName}
              required
              aria-invalid={!!error}
              classNames={{
                label: "bg-white whitespace-nowrap",
              }}
            />

            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </AField>
        );
      }}
    />
  );
};
