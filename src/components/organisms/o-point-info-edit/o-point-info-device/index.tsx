import React from "react";
import { Controller, useWatch, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { getPointsTypeBitString, parsePointsType } from "../o-point-info-edit.helper";

import { AField } from "@/components/atoms/a-field";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { Body1 } from "@/components/atoms/a-typography";
import { FieldGroup } from "@/components/ui/field";
import { useDeviceDataListQuery, useDeviceInfoListQuery } from "@/services/hooks/use-device";
import { type DeviceData, type DeviceInfo, type PointInfo } from "@/types";

interface Props {
  form: UseFormReturn<PointInfo>;
  isEditing: boolean;
}
export const OPointInfoDevice = ({ form, isEditing }: Props) => {
  const { t } = useTranslation("point-info-edit");

  const [
    deviceId,
    deviceInfoId,
    deviceMakerName,
    deviceProductName,
    deviceDataId,
    deviceModelNumber,
  ] = useWatch({
    control: form.control,
    name: [
      "deviceId",
      "deviceInfoId",
      "deviceMakerName",
      "deviceProductName",
      "deviceDataId",
      "deviceModelNumber",
    ],
  });

  const { data: deviceInfoList, isLoading: isDeviceInfoLoading } = useDeviceInfoListQuery({
    isUpdate: isEditing,
  });

  const deviceDataQuery = useDeviceDataListQuery({
    params: {
      deviceInfoId,
    },
    options: {
      enabled: !!deviceInfoId,
    },
  });

  const deviceInfOptions = React.useMemo(
    () =>
      deviceInfoList.map((deviceInfo) => ({
        ...deviceInfo,
        value: String(deviceInfo.deviceId),
        label: deviceInfo.deviceName,
      })),
    [deviceInfoList],
  );

  const deviceDataOptions = React.useMemo(() => {
    if (!deviceDataQuery.data || deviceDataQuery.data.length === 0) return [];
    return deviceDataQuery.data.map((deviceData, index) => ({
      ...deviceData,
      value: String(deviceData.deviceDataId),
      label: deviceData.deviceDataName,
      bit: getPointsTypeBitString(deviceData, deviceDataQuery.status[index]),
      status: deviceDataQuery.status[index],
    }));
  }, [deviceDataQuery.data, deviceDataQuery.status]);

  const handleDeviceChange = React.useCallback(
    (value: string, option?: ASelectOption<DeviceInfo>) => {
      form.setValue("deviceId", Number(value));
      form.setValue("deviceDataId", undefined);
      form.setValue("pointsTypeBits", undefined);

      if (option) {
        form.setValue("deviceName", option.deviceName);
        form.setValue("deviceInfoId", option.deviceInfoId);
        form.setValue("deviceMakerName", option.deviceMakerName);
        form.setValue("deviceProductName", option.deviceProductName);
        form.setValue("deviceModelNumber", option.deviceModelNumber);
      }
    },
    [form],
  );

  const handleDeviceDataChange = React.useCallback(
    (value: string, option?: ASelectOption<DeviceData>) => {
      form.setValue("deviceDataId", Number(value));
      form.setValue("unitName", null);
      form.setValue("unitId", 0);
      form.setValue("deviceIntegerNumber", "");
      form.setValue("deviceDecimalNumber", "");
      if (option) {
        form.setValue("deviceDataName", option.deviceDataName);
        form.setValue("pointTypeName", option.pointTypeName);
        form.setValue("pointSignificantDigits", option.pointSignificantDigits);

        const bitString = option.bit || getPointsTypeBitString(option, option.status || 0);
        form.setValue("pointsTypeBits", bitString);

        const pointType = parsePointsType(bitString).signalType;
        if (pointType) {
          form.setValue("pointType", pointType);
        }
      }
    },
    [form],
  );

  React.useEffect(() => {
    if (isEditing && deviceDataId && deviceDataOptions.length > 0) {
      const selectedOption = deviceDataOptions.find((opt) => opt.deviceDataId === deviceDataId);
      if (selectedOption) {
        handleDeviceDataChange(
          String(selectedOption.deviceDataId),
          selectedOption as ASelectOption<DeviceData>,
        );
      }
    }
  }, [isEditing, deviceDataId, deviceDataOptions, handleDeviceDataChange]);

  React.useEffect(() => {
    if (isEditing && deviceId && deviceInfOptions.length > 0) {
      const selectedOption = deviceInfOptions.find((opt) => opt.deviceId === deviceId);
      if (selectedOption) {
        handleDeviceChange(
          String(selectedOption.deviceId),
          selectedOption as ASelectOption<DeviceInfo>,
        );
      }
    }
  }, [isEditing, deviceId, deviceInfOptions, handleDeviceChange]);

  return (
    <div className="space-y-4 mb-4">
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
                placeholder={t("fields.deviceName")}
                value={field?.value}
                autoFillValue
                aria-invalid={fieldState.invalid}
                onChange={handleDeviceChange}
                options={deviceInfOptions}
                disabled={isEditing || isDeviceInfoLoading}
              />
            </AField>
          )}
        />
      </FieldGroup>
      <div className="space-y-2">
        <div className="flex gap-2">
          <Body1 className="min-w-[150px]">{t("fields.device")}:</Body1>
          <Body1 className="text-secondary-foreground">{deviceMakerName}</Body1>
        </div>
        <div className="flex gap-2">
          <Body1 className="min-w-[150px]">{t("fields.deviceEquipment")}:</Body1>
          <Body1 className="text-secondary-foreground">{`${deviceProductName}(${deviceModelNumber})`}</Body1>
        </div>
      </div>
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
                placeholder={t("fields.deviceData")}
                value={field?.value}
                autoFillValue
                aria-invalid={fieldState.invalid}
                onChange={handleDeviceDataChange}
                options={deviceDataOptions}
                disabled={isEditing || deviceDataQuery.isLoading}
              />
            </AField>
          )}
        />
      </FieldGroup>
    </div>
  );
};
