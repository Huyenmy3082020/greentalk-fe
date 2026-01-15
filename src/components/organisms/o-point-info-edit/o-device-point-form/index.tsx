import React from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { deviceDataList, devices } from "./data";

import type { PointInfoEditFormData } from "../o-point-info-edit-schema";
import type { Device, DeviceData } from "@/types/device.types";

import { ABadge } from "@/components/atoms/a-badge";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { Body1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";

interface Props {
  form: UseFormReturn<PointInfoEditFormData>;
}
export const DevicePointForm = ({ form }: Props) => {
  const { t } = useTranslation("point-info-edit");
  const deviceId = form.watch("deviceId");
  const deviceMakerName = form.watch("deviceMakerName");
  const deviceProductName = form.watch("deviceProductName");
  const pointType = form.watch("pointType");
  const unitName = form.watch("unitName");

  const deviceOptions = devices.map((device) => ({
    ...device,
    value: String(device.deviceId),
    label: device.deviceName,
  }));

  const deviceDataOptions = deviceDataList.map((deviceData) => ({
    ...deviceData,
    value: deviceData.deviceDataId,
    label: deviceData.deviceDataName,
  }));
  return (
    <Card className="py-4">
      <CardContent className="px-4 space-y-6">
        <FieldGroup className="gap-4">
          <Controller
            name="deviceId"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  required
                  id="deviceId"
                  name={field.name}
                  label={t("fields.deviceName")}
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={(value: string, option?: ASelectOption<Device>) => {
                    field.onChange(value);
                    if (option) {
                      form.setValue("deviceMakerName", option.deviceMakerName);
                      form.setValue("deviceProductName", option.deviceProductName);
                    }
                  }}
                  options={deviceOptions}
                />
              </AField>
            )}
          />
          <div className="space-y-2">
            <div className="flex gap-2">
              <Body1 className="w-[150px]">{t("fields.device")}:</Body1>
              <Body1>{deviceMakerName}</Body1>
            </div>
            <div className="flex gap-2">
              <Body1 className="w-[150px]">{t("fields.deviceEquipment")}:</Body1>
              <Body1>{deviceProductName}</Body1>
            </div>
          </div>
        </FieldGroup>
        <FieldGroup className="gap-4">
          <Controller
            name="deviceDataId"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  required
                  id="deviceDataId"
                  name={field.name}
                  label={t("fields.deviceData")}
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={(value: string, option?: ASelectOption<DeviceData>) => {
                    field.onChange(value);
                    if (option) {
                      form.setValue("pointType", option.pointType);
                      form.setValue("unitName", option.unitName);
                      form.setValue("deviceIntegerNumber", option.deviceIntegerNumber);
                      form.setValue("deviceDecimalNumber", option.deviceDecimalNumber);
                    }
                  }}
                  options={deviceDataOptions}
                />
              </AField>
            )}
          />
          <div className="space-y-2">
            <div className="flex gap-2">
              <Body1 className="w-[120px]">{t("fields.pointTypeLabel")}</Body1>
              <ABadge
                variant="outline"
                className="border-primary bg-green-100 rounded-[4px] text-primary px-2 py-1"
              >
                {pointType}
              </ABadge>
            </div>
            <div className="flex gap-2">
              <Body1 className="w-[120px]">{t("fields.unit")}</Body1>
              <ABadge
                id="unitName"
                variant="outline"
                className="border-primary bg-green-100 rounded-[4px] text-primary px-2 py-1"
              >
                {unitName}
              </ABadge>
            </div>
          </div>
        </FieldGroup>
        <React.Activity mode={deviceId === "2" || deviceId === "5" ? "visible" : "hidden"}>
          <FieldGroup className="flex-row items-center">
            <Body1>{t("fields.displaySettings")}</Body1>
            <div className="grid grid-cols-2 gap-4 w-max">
              <Controller
                name="deviceIntegerNumber"
                control={form.control}
                render={({ field, fieldState }) => (
                  <AField data-invalid={fieldState.invalid} className="gap-1 w-[110px]">
                    <AInput
                      required
                      type="number"
                      name={field.name}
                      id="deviceIntegerNumber"
                      label={t("fields.integer")}
                      value={field.value}
                      onChange={field.onChange}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                  </AField>
                )}
              />
              <Controller
                name="deviceDecimalNumber"
                control={form.control}
                render={({ field, fieldState }) => (
                  <AField data-invalid={fieldState.invalid} className="gap-1  w-[110px]">
                    <AInput
                      required
                      type="number"
                      name={field.name}
                      id="deviceDecimalNumber"
                      label={t("fields.decimal")}
                      value={field.value}
                      onChange={field.onChange}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                  </AField>
                )}
              />
            </div>
          </FieldGroup>
        </React.Activity>
      </CardContent>
    </Card>
  );
};
