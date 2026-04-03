import { Controller, type UseFormReturn } from "react-hook-form";

import { OSettingInputField } from "./o-setting-input-filed";

import type { DeviceEditFormData } from "./o-device-edit-schema";
import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";

import { ASelect } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { Skeleton } from "@/components/ui/skeleton";
import { SETTING_TYPE_DEVICE, type DeviceSettingItem } from "@/types";

export const parseSettingOptions = (valueString: string[] | string): ASelectOption[] => {
  if (!valueString) return [];
  return Array.isArray(valueString)
    ? valueString.map((val: string) => ({
        label: val.split(":")[1],
        value: val.split(":")[0],
      }))
    : valueString.split(",").map((val) => ({
        value: val.trim(),
        label: val.trim(),
      }));
};

const SAMPLING_INTERVAL_OPTIONS: ASelectOption[] = [
  { value: "15", label: "15" },
  { value: "30", label: "30" },
  { value: "60", label: "60" },
  { value: "300", label: "300" },
  { value: "600", label: "600" },
];

const MINUTE_OPTIONS: ASelectOption[] = Array.from({ length: 10 }, (_, i) => ({
  value: String(i),
  label: String(i).padStart(1, "0"),
}));

const SECOND_OPTIONS: ASelectOption[] = Array.from({ length: 60 }, (_, i) => ({
  value: String(i),
  label: String(i).padStart(2, "0"),
}));

interface ODeviceEditDynamicSectionsProps {
  form: UseFormReturn<DeviceEditFormData>;
  t: (key: string) => string;
  deviceSettings: Partial<DeviceSettingItem>[];
  parentDeviceOptions: ASelectOption[];
  ctRatingOptions: ASelectOption[];
  showSettings: boolean;
  showCtRating: boolean;
  showParentDevice: boolean;
  showSampling: boolean;
  isLoadingSettings: boolean;
  isLoadingParents: boolean;
  isLoadingCtRating: boolean;
  isLoadingSampling: boolean;
  isUpdate?: boolean;
}

const SettingsSkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="flex flex-col gap-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-10 w-full rounded-md" />
      </div>
    ))}
  </div>
);

const SingleFieldSkeleton = () => (
  <div className="flex flex-col gap-2 w-full">
    <Skeleton className="h-4 w-20" />
    <Skeleton className="h-10 w-full rounded-md" />
  </div>
);

export const ODeviceEditDynamicSections = ({
  form,
  t,
  deviceSettings,
  parentDeviceOptions,
  ctRatingOptions,
  showSettings,
  showCtRating,
  showParentDevice,
  showSampling,
  isLoadingSettings,
  isLoadingParents,
  isLoadingCtRating,
  isLoadingSampling,
  isUpdate,
}: ODeviceEditDynamicSectionsProps) => {
  return (
    // Card + title luôn hiển thị, không phụ thuộc điều kiện nào
    <div className="flex flex-col gap-6 rounded-lg bg-white p-4 ">
      {/* CT Rating */}
      {(showCtRating || isLoadingCtRating) && (
        <>
          <Subtitle1 className="text-slate-900">{t("ctSetting")}</Subtitle1>
          {isLoadingCtRating ? (
            <SingleFieldSkeleton />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <Controller
                name="ctRating"
                control={form.control}
                render={({ field }) => (
                  <ASelect
                    id="ctRating"
                    name="ctSetting"
                    label={t("ctSetting")}
                    options={ctRatingOptions}
                    value={field.value}
                    onChange={(val) => field.onChange(val)}
                    autoFillValue
                    required
                    disabled={isUpdate}
                    classNames={{ label: "bg-white" }}
                  />
                )}
              />
            </div>
          )}
        </>
      )}
      <Subtitle1 className="text-slate-900">{t("deviceSetting")}</Subtitle1>
      {/* Settings */}
      {(showSettings || isLoadingSettings) && (
        <>
          {isLoadingSettings ? (
            <SettingsSkeleton />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {deviceSettings.map((setting) => {
                const isTextInput = setting.type === SETTING_TYPE_DEVICE.INPUT;
                if (isTextInput) {
                  return (
                    <OSettingInputField
                      key={setting.devicePropertyName}
                      setting={setting}
                      form={form}
                      t={t}
                    />
                  );
                }
                const selectOptions = parseSettingOptions(setting.valueSel || "");
                return (
                  <Controller
                    key={setting.devicePropertyId}
                    name={`settings.${String(setting.devicePropertyId)}`}
                    control={form.control}
                    render={({ field }) => (
                      <ASelect
                        id={`setting-${setting.devicePropertyId}`}
                        name={`setting-${setting.devicePropertyId}`}
                        label={`${setting.devicePropertyId} . ${setting.devicePropertyName}`}
                        required
                        options={selectOptions}
                        value={field.value}
                        onChange={(val) => field.onChange(val)}
                        autoFillValue
                        classNames={{ label: "bg-white" }}
                      />
                    )}
                  />
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Parent Device */}
      {(showParentDevice || isLoadingParents) && (
        <>
          <Subtitle1 className="text-slate-900">{t("form.parentDevice")}</Subtitle1>
          {isLoadingParents ? (
            <SingleFieldSkeleton />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <Controller
                name="deviceParentId"
                control={form.control}
                render={({ field }) => (
                  <ASelect
                    id="deviceParentId"
                    name="deviceParentId"
                    label={t("deviceParentName")}
                    options={parentDeviceOptions}
                    value={field.value}
                    required
                    onChange={(val) => field.onChange(val)}
                    autoFillValue
                    classNames={{ label: "bg-white" }}
                  />
                )}
              />
            </div>
          )}
        </>
      )}

      {/* Sampling */}
      {(showSampling || isLoadingSampling) && (
        <>
          <Subtitle1 className="text-slate-900">{t("form.samplingTime")}</Subtitle1>
          {isLoadingSampling ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-10 w-full rounded-md" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <Controller
                name="requestInterval"
                control={form.control}
                render={({ field }) => (
                  <ASelect
                    id="requestInterval"
                    name="requestInterval"
                    label={t("form.requestInterval")}
                    options={SAMPLING_INTERVAL_OPTIONS}
                    value={field.value}
                    onChange={(val) => field.onChange(val)}
                    autoFillValue
                    classNames={{ label: "bg-white" }}
                  />
                )}
              />
              <Controller
                name="startingMinute"
                control={form.control}
                render={({ field }) => (
                  <ASelect
                    id="startingMinute"
                    name="startingMinute"
                    label={t("form.startingMinute")}
                    options={MINUTE_OPTIONS}
                    value={field.value}
                    onChange={(val) => field.onChange(val)}
                    autoFillValue
                    classNames={{ label: "bg-white" }}
                  />
                )}
              />
              <Controller
                name="startingSecond"
                control={form.control}
                render={({ field }) => (
                  <ASelect
                    id="startingSecond"
                    name="startingSecond"
                    label={t("form.startingSecond")}
                    options={SECOND_OPTIONS}
                    value={field.value}
                    onChange={(val) => field.onChange(val)}
                    autoFillValue
                    classNames={{ label: "bg-white" }}
                  />
                )}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};
