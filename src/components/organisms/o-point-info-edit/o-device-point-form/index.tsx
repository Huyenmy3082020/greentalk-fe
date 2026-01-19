import React from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { PointInfoEditFormData } from "../o-point-info-edit-schema";
import type { DeviceData, DeviceDataBase, DeviceInfo } from "@/types";

import { ABadge } from "@/components/atoms/a-badge";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { Body1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import {
  useDeviceDataBaseListQuery,
  useDeviceDataListQuery,
  useDeviceInfoListQuery,
} from "@/services/hooks/use-device";

interface Props {
  form: UseFormReturn<PointInfoEditFormData>;
}
export const DevicePointForm = ({ form }: Props) => {
  const { t } = useTranslation("point-info-edit");

  // Get form values
  const deviceId = form.watch("deviceId");
  const deviceInfoId = form.watch("deviceInfoId");
  const deviceMakerName = form.watch("deviceMakerName");
  const deviceProductName = form.watch("deviceProductName");
  const pointType = form.watch("pointType");
  const pointSignificantDigits = form.watch("pointSignificantDigits");
  const unitName = form.watch("unitName");
  const deviceDataId = form.watch("deviceDataId");

  /**
   * Get device info list
   * @description: Device info list is used to display the device info options in the select component
   * @param {boolean} isUpdate - The update flag, if true, the device info list will be updated
   * @param {Function} onSuccess - The success callback function, the device info list will be set to the form
   */
  const { data: deviceInfoList, isLoading: isDeviceInfoLoading } = useDeviceInfoListQuery({
    isUpdate: false,
    onSuccess: React.useCallback(
      (data: DeviceInfo[]) => {
        form.setValue("deviceId", data[0]?.deviceId);
        form.setValue("deviceInfoId", data[0]?.deviceInfoId);
        form.setValue("deviceMakerName", data[0]?.deviceMakerName);
        form.setValue("deviceProductName", data[0]?.deviceProductName);
      },
      [form],
    ),
  });

  const deviceOptions = deviceInfoList?.map((deviceInfo: DeviceInfo) => ({
    ...deviceInfo,
    value: String(deviceInfo.deviceId),
    label: deviceInfo.deviceName,
  }));

  /**
   * Get device data list
   * @description: Device data list is used to display the device data options in the select component
   * @param {DeviceDataParams} params - The device data params
   * @param {Function} onSuccess - The success callback function, the device data list will be set to the form
   * @returns {DeviceData[]} Device data list
   */
  const { data: deviceDataList, isLoading: isDeviceDataLoading } = useDeviceDataListQuery(
    {
      params: {
        deviceInfoId,
      },
      onSuccess: React.useCallback(
        (data: DeviceData[]) => {
          form.setValue("deviceDataId", data[0]?.deviceDataId);
          form.setValue("pointSignificantDigits", data[0]?.pointSignificantDigits);

          if (data[0]?.pointSignificantDigits) {
            const [integer, decimal] = data[0]?.pointSignificantDigits?.split(",") ?? [];
            form.setValue("deviceIntegerNumber", Number(integer));
            form.setValue("deviceDecimalNumber", Number(decimal));
          }
        },
        [form],
      ),
    },
    {
      enabled: !!deviceInfoId,
    },
  );

  const deviceDataOptions = deviceDataList?.map((deviceData: DeviceData) => ({
    ...deviceData,
    value: String(deviceData.deviceDataId),
    label: deviceData.deviceDataName,
  }));

  useDeviceDataBaseListQuery({
    params: {
      deviceId,
      deviceDataId,
      deviceInfoId,
    },
    options: {
      enabled: !!deviceId && !!deviceInfoId && !!deviceDataId,
    },
    onSuccess: React.useCallback(
      (data: DeviceDataBase) => {
        form.setValue("pointType", data.pointsType);
        form.setValue("unitName", data.unitName);
      },
      [form],
    ),
  });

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
                  value={String(field?.value)}
                  aria-invalid={fieldState.invalid}
                  onChange={(value: string, option?: ASelectOption<DeviceInfo>) => {
                    field.onChange(value);
                    if (option) {
                      form.setValue("deviceInfoId", option.deviceInfoId);
                      form.setValue("deviceMakerName", option.deviceMakerName);
                      form.setValue("deviceProductName", option.deviceProductName);
                    }
                  }}
                  options={deviceOptions}
                  disabled={isDeviceInfoLoading}
                />
              </AField>
            )}
          />
          <div className="space-y-2">
            <div className="flex gap-2">
              <Body1 className="min-w-[150px]">{t("fields.device")}:</Body1>
              <Body1>{deviceMakerName}</Body1>
            </div>
            <div className="flex gap-2">
              <Body1 className="min-w-[150px]">{t("fields.deviceEquipment")}:</Body1>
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
                  value={String(field?.value)}
                  aria-invalid={fieldState.invalid}
                  onChange={(value: string, option?: ASelectOption<DeviceData>) => {
                    field.onChange(value);
                    if (option) {
                      form.setValue("pointSignificantDigits", option.pointSignificantDigits);
                      if (option.pointSignificantDigits) {
                        const [integer, decimal] = option.pointSignificantDigits?.split(",") ?? [];
                        form.setValue("deviceIntegerNumber", Number(integer));
                        form.setValue("deviceDecimalNumber", Number(decimal));
                      }
                    }
                  }}
                  options={deviceDataOptions}
                  disabled={isDeviceDataLoading}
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
        <React.Activity mode={pointSignificantDigits ? "visible" : "hidden"}>
          <FieldGroup className="flex-row flex-wrap items-center gap-x-8 gap-y-4">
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
                      disabled={isDeviceDataLoading}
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
                      disabled={isDeviceDataLoading}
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
