import React, { useMemo } from "react";
import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";

import { parseSettingOptions } from "./o-device-edit-dynamic-sections";
import { buildSafeRegex } from "./o-device-edit-hepler";
import { createDeviceEditSchema, type DeviceEditFormData } from "./o-device-edit-schema";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";

import { useI18nForm } from "@/hooks";
import { ROUTES, getSearchParamValue } from "@/lib/configs";
import { formatDateTime } from "@/lib/helpers";
import { notification } from "@/lib/notification";
import {
  useDeviceCtRatingQuery,
  useDeviceInfoByTypeQuery,
  useDeviceMakerListQuery,
  useDeviceMutations,
  useDeviceParentListQuery,
  useDeviceSamplingTimeQuery,
  useDeviceSettingQuery,
  useDeviceTypeListQuery,
  useDeviceDetailQuery,
} from "@/services/hooks";
import {
  SETTING_TYPE_DEVICE,
  type DeviceInfoByType,
  type DeviceResultState,
  type DeviceSaveRequest,
} from "@/types";

const IP_FLAG_GATEWAY = "1" as const;

/**
 * Description: Shared logic hook for Device Edit form.
 * Cascade: Maker → DeviceType (dmid) → Product (dmid+dtid) → 4 dynamic sections (diid).
 * Show/hide: CT Rating + Parent (ipFlag), Sampling (samplingFlag).
 * @returns form, options, handlers, visibility flags, loading states
 */
export const useDeviceEditForm = () => {
  const { t } = useTranslation("device");
  const navigate = useNavigate();
  const location = useLocation();

  const deviceId = getSearchParamValue(location.search, "did");
  const isEditMode = deviceId !== null && deviceId !== undefined && String(deviceId).trim() !== "";

  const schema = useMemo(() => createDeviceEditSchema(t), [t]);

  const form = useI18nForm<DeviceEditFormData>({
    schema,
    defaultValues: {
      deviceName: "",
      deviceMakerId: "",
      deviceTypeId: "",
      deviceInfoId: "",
      deviceParentId: "",
      serialNumber: "",
      purchaseDate: isEditMode ? null : new Date(),
      settings: {},
      ctRating: "",
      requestInterval: "",
      startingMinute: "",
      startingSecond: "",
    },
    mode: "onChange",
  });

  const watchedMakerId = useWatch({ control: form.control, name: "deviceMakerId" });
  const watchedTypeId = useWatch({ control: form.control, name: "deviceTypeId" });
  const watchedInfoId = useWatch({ control: form.control, name: "deviceInfoId" });

  const parsedMakerId = React.useMemo(
    () => (watchedMakerId ? Number(watchedMakerId) : 0),
    [watchedMakerId],
  );
  const parsedTypeId = React.useMemo(
    () => (watchedTypeId ? Number(watchedTypeId) : 0),
    [watchedTypeId],
  );
  const parsedInfoId = React.useMemo(
    () => (watchedInfoId ? Number(watchedInfoId) : 0),
    [watchedInfoId],
  );

  const { data: makerList, isLoading: isLoadingMakers } = useDeviceMakerListQuery();

  const { data: deviceTypeList, isLoading: isLoadingDeviceTypes } = useDeviceTypeListQuery({
    params: { dmid: parsedMakerId },
  });

  const { data: deviceInfoByType, isLoading: isLoadingInfoByType } = useDeviceInfoByTypeQuery({
    params: { dmid: parsedMakerId, dtid: parsedTypeId },
  });
  const { data: deviceSettings, isLoading: isLoadingSettings } = useDeviceSettingQuery({
    params: { diid: parsedInfoId },
  });

  const { data: parentDevices, isLoading: isLoadingParents } = useDeviceParentListQuery({
    params: { diid: parsedInfoId },
  });

  const { data: ctRatings, isLoading: isLoadingCtRating } = useDeviceCtRatingQuery({
    params: { diid: parsedInfoId },
  });

  const { data: samplingTime, isLoading: isLoadingSampling } = useDeviceSamplingTimeQuery({
    params: { diid: parsedInfoId },
  });

  const { data: deviceDetail, isLoading: isLoadingDetail } = useDeviceDetailQuery(deviceId ?? "");

  const { save, isSaving, update, isUpdating } = useDeviceMutations();
  const selectOptionsMap = React.useMemo<Record<string, ASelectOption[]>>(() => {
    return deviceSettings.reduce(
      (acc, setting) => {
        acc[String(setting.devicePropertyId)] = parseSettingOptions(
          setting.valueSel || setting.devicePropertyValue || "",
        );
        return acc;
      },
      {} as Record<string, ASelectOption[]>,
    );
  }, [deviceSettings]);

  /** Auto-select first option only in create mode */
  React.useEffect(() => {
    if (isEditMode) return;
    if (makerList.length > 0 && !watchedMakerId) {
      const firstMakerId = String(makerList[0].deviceMakerId);
      form.setValue("deviceMakerId", firstMakerId);
      form.setValue("deviceTypeId", "");
      form.setValue("deviceInfoId", "");
      form.setValue("deviceParentId", "");
      form.setValue("ctRating", "");
      form.setValue("settings", {});
      form.setValue("requestInterval", "");
      form.setValue("startingMinute", "");
      form.setValue("startingSecond", "");
    }
  }, [makerList, watchedMakerId, form, isEditMode]);

  React.useEffect(() => {
    if (isEditMode && deviceDetail) {
      form.reset({
        deviceName: deviceDetail.deviceName || "",
        deviceMakerId: deviceDetail.deviceInfo?.deviceMakerId
          ? String(deviceDetail.deviceInfo.deviceMakerId)
          : "",
        deviceTypeId: deviceDetail.deviceInfo?.deviceTypeId
          ? String(deviceDetail.deviceInfo.deviceTypeId)
          : "",
        deviceInfoId: deviceDetail.deviceInfo?.deviceInfoId
          ? String(deviceDetail.deviceInfo.deviceInfoId)
          : "",
        deviceParentId: deviceDetail.deviceParentId ? String(deviceDetail.deviceParentId) : "",
        serialNumber: deviceDetail.deviceSerialNumber || "",
        purchaseDate: deviceDetail.deviceAcquisitionDate
          ? new Date(deviceDetail.deviceAcquisitionDate)
          : null,
        ctRating: "",
        requestInterval: deviceDetail.sampling?.requestInterval
          ? String(deviceDetail.sampling.requestInterval)
          : "",
        startingMinute: deviceDetail.sampling?.startingMinute
          ? String(deviceDetail.sampling.startingMinute)
          : "",
        startingSecond: deviceDetail.sampling?.startingSecond
          ? String(deviceDetail.sampling.startingSecond)
          : "",
        settings: Array.isArray(deviceDetail?.devicePropertyValueList)
          ? deviceDetail.devicePropertyValueList.reduce(
              (acc: Record<string, string>, item: Record<string, unknown>) => {
                const key = item.propertyId ?? item.devicePropertyId ?? item.dpvDevicePropertyId;

                const value = item.value ?? item.devicePropertyValue ?? "";

                if (key !== null && key !== undefined) {
                  acc[String(key)] = String(value);
                }

                return acc;
              },
              {} as Record<string, string>,
            )
          : {},
      });
    }
  }, [deviceDetail, isEditMode, form]);

  React.useEffect(() => {
    if (isEditMode) return;
    if (deviceTypeList.length > 0 && !watchedTypeId) {
      const firstTypeId = String(deviceTypeList[0].deviceTypeId);
      form.setValue("deviceTypeId", firstTypeId);
      form.setValue("deviceInfoId", "");
      form.setValue("deviceParentId", "");
      form.setValue("ctRating", "");
      form.setValue("settings", {});
      form.setValue("requestInterval", "");
      form.setValue("startingMinute", "");
      form.setValue("startingSecond", "");
    }
  }, [deviceTypeList, watchedTypeId, form, isEditMode]);

  React.useEffect(() => {
    if (isEditMode) return;
    if (deviceInfoByType.length > 0 && !watchedInfoId) {
      const firstInfoId = String(deviceInfoByType[0].deviceInfoId);
      form.setValue("deviceInfoId", firstInfoId);
      form.setValue("deviceParentId", "");
      form.setValue("ctRating", "");
      form.setValue("settings", {});
      form.setValue("requestInterval", "");
      form.setValue("startingMinute", "");
      form.setValue("startingSecond", "");
    }
  }, [deviceInfoByType, watchedInfoId, form, isEditMode]);

  const selectedProduct = React.useMemo<DeviceInfoByType | undefined>(
    () => deviceInfoByType.find((info) => String(info.deviceInfoId) === watchedInfoId),
    [deviceInfoByType, watchedInfoId],
  );

  console.log("ctRatings", ctRatings.length);
  const ipFlag = selectedProduct?.deviceIpaddressFlag ?? "";
  const hasValidCtRating = React.useMemo(
    () => ctRatings.some((ct) => Number(ct.ctRating) !== -1),
    [ctRatings],
  );
  const showCtRating =
    parsedInfoId > 0 && ipFlag !== IP_FLAG_GATEWAY && (hasValidCtRating || ctRatings.length === 0);
  const showParentDevice = parsedInfoId > 0 && ipFlag !== IP_FLAG_GATEWAY;
  const showSampling = parsedInfoId > 0 && samplingTime !== null && samplingTime?.enabled === true;
  const showSettings = parsedInfoId > 0 && deviceSettings.length > 0;

  const handleMakerChange = React.useCallback(
    (value: string) => {
      form.setValue("deviceMakerId", value);
      form.setValue("deviceTypeId", "");
      form.setValue("deviceInfoId", "");
      form.setValue("deviceParentId", "");
      form.setValue("ctRating", "");
      form.setValue("requestInterval", "");
      form.setValue("startingMinute", "");
      form.setValue("startingSecond", "");
    },
    [form],
  );

  const handleTypeChange = React.useCallback(
    (value: string) => {
      form.setValue("deviceTypeId", value);
      form.setValue("deviceInfoId", "");
      form.setValue("deviceParentId", "");
      form.setValue("ctRating", "");
      form.setValue("settings", {});
      form.setValue("requestInterval", "");
      form.setValue("startingMinute", "");
      form.setValue("startingSecond", "");
      form.clearErrors("settings");
    },
    [form],
  );

  const handleProductChange = React.useCallback(
    (value: string) => {
      form.setValue("deviceInfoId", value);
      form.setValue("deviceParentId", "");
      form.setValue("ctRating", "");
      form.setValue("settings", {});
      form.setValue("requestInterval", "");
      form.setValue("startingMinute", "");
      form.setValue("startingSecond", "");
      form.clearErrors("settings");
    },
    [form],
  );
  /**
   * Description: Validates dynamic text-type settings for required + regex pattern.
   * Uses form.setError() since Controller rules are ignored when zodResolver is active.
   * @returns {boolean} - true if all settings are valid
   */
  const validateDynamicSettings = React.useCallback(() => {
    let isValid = true;
    for (const setting of deviceSettings) {
      if (setting.type !== SETTING_TYPE_DEVICE.INPUT) continue;
      const key = String(setting.devicePropertyId);
      const fieldName = `settings.${key}` as const;
      const value = form.getValues(fieldName);
      if (!value || value.trim() === "") {
        form.setError(fieldName, {
          type: "required",
          message: t("form.validation.settingRequired"),
        });
        isValid = false;
      } else if (setting.valueReg) {
        const regex = buildSafeRegex(setting.valueReg);
        if (regex && !regex.test(value)) {
          form.setError(fieldName, {
            type: "pattern",
            message: t("form.validation.settingInvalidFormat"),
          });
          isValid = false;
        }
      }
    }
    return isValid;
  }, [deviceSettings, form, t]);

  const makerOptions = React.useMemo<ASelectOption[]>(
    () => makerList.map((m) => ({ value: String(m.deviceMakerId), label: m.companyName })),
    [makerList],
  );

  const deviceTypeOptions = React.useMemo<ASelectOption[]>(
    () =>
      deviceTypeList?.map((dt) => ({ value: String(dt.deviceTypeId), label: dt.deviceTypeName })) ??
      [],
    [deviceTypeList],
  );

  const productOptions = React.useMemo<ASelectOption[]>(
    () =>
      deviceInfoByType?.map((info) => ({
        value: String(info.deviceInfoId),
        label: `${info.deviceProductName} (${info.deviceModelNumber})`,
      })) ?? [],
    [deviceInfoByType],
  );

  const parentDeviceOptions = React.useMemo<ASelectOption[]>(
    () => parentDevices?.map((pd) => ({ value: String(pd.deviceId), label: pd.notes ?? "" })) ?? [],
    [parentDevices],
  );

  const ctRatingOptions = React.useMemo<ASelectOption[]>(
    () =>
      ctRatings?.map((ct) => ({ value: String(ct.ctRating), label: String(ct.ctRating) })) ?? [],
    [ctRatings],
  );

  const getSettingDisplayValue = (
    type: string,
    value: string,
    selectOptions: ASelectOption[] = [],
  ): string => {
    if (type === SETTING_TYPE_DEVICE.SELECT) {
      const matched = selectOptions.find((opt) => String(opt.value) === String(value));
      return matched?.label ?? value;
    }

    return value;
  };
  const handleSubmit = form.handleSubmit(async (data) => {
    if (!validateDynamicSettings()) return;
    const properties = deviceSettings.map((setting) => ({
      propertyId: setting.devicePropertyId,
      type: setting.type,
      value: data.settings?.[String(setting.devicePropertyId)] ?? setting.devicePropertyValue,
    }));
    if (properties.length === 0) {
      notification.error(t("notification.noSettingsToSave"));
      return;
    }
    const basePayload = {
      deviceId: isEditMode && deviceId ? Number(deviceId) : null,
      deviceName: data.deviceName,
      ctRating: data.ctRating ? Number(data.ctRating) : undefined,
      serialNumber: data.serialNumber ?? "",
      acquisitionDate: data.purchaseDate
        ? formatDateTime(data.purchaseDate, "DISPLAY_WITH_TIME")
        : undefined,
    };

    let response;
    if (isEditMode && deviceId) {
      const updatePayload: DeviceSaveRequest = {
        ...basePayload,
        deviceId: Number(deviceId),
        deviceInfoId: Number(data.deviceInfoId),
        parentDeviceId: data.deviceParentId ? Number(data.deviceParentId) : 0,
        properties,
        sampling: showSampling
          ? {
              enabled: true,
              requestInterval: Number(data.requestInterval) || 60,
              startingMinute: Number(data.startingMinute) || 0,
              startingSecond: Number(data.startingSecond) || 0,
            }
          : undefined,
      };
      response = await update(updatePayload);
    } else {
      const properties = deviceSettings.map((setting) => ({
        propertyId: setting.devicePropertyId,
        value: data.settings?.[String(setting.devicePropertyId)] ?? setting.devicePropertyValue,
      }));
      if (properties.length === 0) {
        notification.error(t("notification.noSettingsToSave"));
        return;
      }
      const createPayload: DeviceSaveRequest = {
        ...basePayload,
        deviceId: null,
        deviceInfoId: Number(data.deviceInfoId),
        parentDeviceId: data.deviceParentId ? Number(data.deviceParentId) : 0,
        properties,
        sampling: showSampling
          ? {
              enabled: true,
              requestInterval: Number(data.requestInterval) || 60,
              startingMinute: Number(data.startingMinute) || 0,
              startingSecond: Number(data.startingSecond) || 0,
            }
          : undefined,
      };
      response = await save(createPayload);
    }

    // Build the result state manually from selected options/form data
    const selectedMaker = makerOptions.find((o) => o.value === data.deviceMakerId);
    const selectedType = deviceTypeOptions.find((o) => o.value === data.deviceTypeId);
    const selectedParent = parentDeviceOptions.find((o) => o.value === data.deviceParentId);

    const resultState: DeviceResultState = {
      isEditMode,
      deviceId: response?.data?.deviceId ?? (isEditMode && deviceId ? Number(deviceId) : null),
      deviceName: data.deviceName,
      makerName: selectedMaker?.label ?? "",
      deviceTypeName: selectedType?.label ?? "",
      productName: selectedProduct
        ? `${selectedProduct.deviceProductName} (${selectedProduct.deviceModelNumber})`
        : "",
      ctSetting: showCtRating && data.ctRating ? String(data.ctRating) : "",
      settingItems: properties
        .map((prop) => {
          const matchingSetting = deviceSettings.find(
            (s) => s.devicePropertyId === prop.propertyId,
          );
          if (!matchingSetting) return "";

          const selectOptions = selectOptionsMap[String(matchingSetting.devicePropertyId)] || [];

          const displayValue = getSettingDisplayValue(
            matchingSetting.type,
            String(prop.value),
            selectOptions,
          );

          return `${matchingSetting.devicePropertyId} . ${matchingSetting.devicePropertyName}: ${displayValue}`;
        })
        .filter(Boolean),
      parentDeviceName: showParentDevice && selectedParent ? selectedParent.label : "",
      serialNumber: data.serialNumber ?? "",
      purchaseDate: data.purchaseDate ? formatDateTime(data.purchaseDate, "DISPLAY_WITH_TIME") : "",
    };

    if (isEditMode) {
      navigate(`${ROUTES.DASHBOARD.UTILITY.DEVICE_RESULT}?did=${deviceId}`, {
        state: resultState,
      });
    } else {
      navigate(`${ROUTES.DASHBOARD.UTILITY.DEVICE_RESULT}`, {
        state: resultState,
      });
    }
  });

  const handleBackToList = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.DEVICE_LIST);
  };

  const isLoadingInitialData = isLoadingMakers || isLoadingDetail;
  const isLoadingDependentData =
    isLoadingDeviceTypes ||
    isLoadingInfoByType ||
    isLoadingSettings ||
    isLoadingParents ||
    isLoadingCtRating ||
    isLoadingSampling;

  const handleNavigatorBulkDevice = () => {
    navigate(`${ROUTES.DASHBOARD.UTILITY.DEVICE_POINT_BATCH_EDIT}?did=${deviceId}`);
  };

  return {
    form,
    isEditMode,
    t,

    handleMakerChange,
    handleTypeChange,
    handleProductChange,

    makerOptions,
    deviceTypeOptions,
    productOptions,
    parentDeviceOptions,
    ctRatingOptions,

    /** Raw data */
    deviceSettings,
    samplingTime,

    /** Visibility flags */
    showCtRating,
    showParentDevice,
    showSampling,
    showSettings,

    handleSubmit,
    handleBackToList,
    handleNavigatorBulkDevice,

    isLoadingMakers,
    isLoadingDeviceTypes,
    isLoadingInfoByType,
    isLoadingSettings,
    isLoadingParents,
    isLoadingCtRating,
    isLoadingSampling,
    isLoadingInitialData,
    isLoadingDependentData,
    isSaving,
    isUpdating,
    diid: parsedInfoId,
  };
};
