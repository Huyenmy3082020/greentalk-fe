import React from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { getPointsTypeBitString, parsePointsType } from "../o-point-info-edit.helper";

import { AField } from "@/components/atoms/a-field";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { Body1 } from "@/components/atoms/a-typography";
import { MSelectAsync } from "@/components/molecules/m-select-async";
import { FieldGroup } from "@/components/ui/field";
import { QUERY_KEYS } from "@/lib/configs";
import { deviceService } from "@/services/api";
import { useDeviceDataListQuery } from "@/services/hooks/use-device";
import { type ApiListData, type DeviceData, type DeviceInfo, type PointInfo } from "@/types";

interface Props {
  form: UseFormReturn<PointInfo>;
  isEditing: boolean;
}
export const OPointInfoDevice = ({ form, isEditing }: Props) => {
  const { t } = useTranslation("point-info-edit");

  const deviceInfoId = form.watch("deviceInfoId");
  const deviceMakerName = form.watch("deviceMakerName");
  const deviceProductName = form.watch("deviceProductName");
  const deviceDataId = form.watch("deviceDataId");

  const deviceDataQuery = useDeviceDataListQuery({
    params: {
      deviceInfoId,
    },
    options: {
      enabled: !!deviceInfoId,
    },
  });

  const deviceDataList = React.useMemo(() => {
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
        form.setValue("deviceInfoId", option.deviceInfoId);
        form.setValue("deviceMakerName", option.deviceMakerName);
        form.setValue("deviceProductName", option.deviceProductName);
      }
    },
    [form],
  );

  const handleDeviceDataChange = React.useCallback(
    (value: string, option?: ASelectOption<DeviceData>) => {
      form.setValue("deviceDataId", Number(value));

      if (option) {
        form.setValue("pointsType", option.pointsType);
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
    if (isEditing && deviceDataId && deviceDataList.length > 0) {
      const selectedOption = deviceDataList.find((opt) => opt.deviceDataId === deviceDataId);
      if (selectedOption) {
        handleDeviceDataChange(String(deviceDataId), selectedOption as ASelectOption<DeviceData>);
      }
    }
  }, [isEditing, deviceDataId, deviceDataList, handleDeviceDataChange]);

  return (
    <div className="space-y-4 mb-4">
      <FieldGroup className="gap-4">
        <Controller
          name="deviceId"
          control={form.control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <MSelectAsync<DeviceInfo, ApiListData<DeviceInfo>>
                required
                id="deviceId"
                name={field.name}
                label={t("fields.deviceName")}
                value={field?.value}
                autoSelectFirstOption
                aria-invalid={fieldState.invalid}
                onChange={handleDeviceChange}
                queryOptions={{
                  queryKey: QUERY_KEYS.DEVICE.GET_INFO_LIST(false) as unknown as string[],
                  queryFn: () => deviceService.getDeviceInfoList(false),
                  select: (data: ApiListData<DeviceInfo>) =>
                    data.content.map((deviceInfo) => ({
                      ...deviceInfo,
                      value: String(deviceInfo.deviceId),
                      label: deviceInfo.deviceName,
                    })),
                }}
                disabled={isEditing}
              />
            </AField>
          )}
        />
      </FieldGroup>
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
                value={field?.value ?? undefined}
                autoFillValue
                aria-invalid={fieldState.invalid}
                onChange={handleDeviceDataChange}
                options={deviceDataList}
                disabled={isEditing}
              />
            </AField>
          )}
        />
      </FieldGroup>
    </div>
  );
};
