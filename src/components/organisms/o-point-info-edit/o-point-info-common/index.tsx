import React from "react";
import { Controller, useWatch, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { PointInfo } from "@/types";

import { ABadge } from "@/components/atoms/a-badge";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { Body1 } from "@/components/atoms/a-typography";
import { FieldGroup } from "@/components/ui/field";
import { useDeviceDataBaseListQuery } from "@/services/hooks";

interface OPointInfoCommonProps {
  form: UseFormReturn<PointInfo>;
  isEditing?: boolean;
}
export const OPointInfoCommon = ({ form, isEditing }: OPointInfoCommonProps) => {
  const { t } = useTranslation("point-info-edit");

  const [unitName, deviceId, deviceDataId, deviceInfoId] = useWatch({
    control: form.control,
    name: ["unitName", "deviceId", "deviceDataId", "deviceInfoId"],
  });

  const { data: deviceDataBase, isLoading: isDeviceDataBaseLoading } = useDeviceDataBaseListQuery({
    params: {
      deviceId,
      deviceDataId,
      deviceInfoId,
    },
    options: {
      enabled: !!deviceId && !!deviceInfoId && !!deviceDataId,
    },
  });

  React.useEffect(() => {
    if (!isEditing && deviceDataBase) {
      form.setValue("unitName", deviceDataBase.unitName);
      form.setValue("unitId", deviceDataBase.unitId);
      if (deviceDataBase.pointSignificantDigits) {
        const [integer, decimal] = deviceDataBase.pointSignificantDigits.split(",");
        form.setValue("deviceIntegerNumber", integer);
        form.setValue("deviceDecimalNumber", decimal);
      }
    }
  }, [deviceDataBase, form, isEditing]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 h-8">
        {unitName && (
          <>
            <Body1 className="w-[120px] self-center">{t("fields.unit")}:</Body1>
            <ABadge
              id="unitName"
              variant="outline"
              className="border-primary bg-green-100 rounded-[4px] text-primary px-2 py-1"
            >
              {unitName}
            </ABadge>
          </>
        )}
      </div>
      {deviceDataBase?.pointSignificantDigits && (
        <FieldGroup className="flex-row flex-wrap items-start gap-x-8 gap-y-4">
          <Body1 className="mt-[15px]">{t("fields.displaySettings")}</Body1>
          <div className="grid grid-cols-2 gap-4 w-max">
            <Controller
              name="deviceIntegerNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid} className="gap-1 w-[110px]">
                  <AInput
                    required
                    name={field?.name}
                    id="deviceIntegerNumber"
                    label={t("fields.integer")}
                    value={field?.value ?? ""}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const value = e.target.value;
                      field.onChange(value);
                    }}
                    aria-invalid={fieldState.invalid}
                    disabled={isDeviceDataBaseLoading}
                  />
                  {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                </AField>
              )}
            />
            <Controller
              name="deviceDecimalNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid} className="gap-1 w-[110px]">
                  <AInput
                    required
                    name={field?.name}
                    id="deviceDecimalNumber"
                    label={t("fields.decimal")}
                    value={field.value ?? ""}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const value = e.target.value;
                      field.onChange(value);
                    }}
                    aria-invalid={fieldState.invalid}
                    disabled={isDeviceDataBaseLoading}
                  />
                  {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                </AField>
              )}
            />
          </div>
        </FieldGroup>
      )}
    </div>
  );
};
