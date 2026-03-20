import { Controller, type UseFormReturn } from "react-hook-form";

import type { DeviceEditFormData } from "./o-device-edit-schema";
import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { DeviceSettingItem } from "@/types";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { Skeleton } from "@/components/ui/skeleton";

const SETTING_TYPE_TEXT = "text" as const;

const parseSettingOptions = (valueString: string[] | string): ASelectOption[] => {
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
  <div className="flex flex-col gap-2 w-full max-w-sm">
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
}: ODeviceEditDynamicSectionsProps) => (
  <>
    {(showSettings || isLoadingSettings) && (
      <div className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4">
        <Subtitle1 className="text-slate-900">{t("deviceSetting")}</Subtitle1>

        {isLoadingSettings ? (
          <SettingsSkeleton />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {deviceSettings.map((setting) => {
              const isTextInput = setting.type === SETTING_TYPE_TEXT;

              if (isTextInput) {
                return (
                  <Controller
                    key={setting.devicePropertyId}
                    name={`settings.${String(setting.devicePropertyId)}`}
                    control={form.control}
                    defaultValue={setting.devicePropertyValue}
                    render={({ field, fieldState }) => (
                      <AField data-invalid={fieldState.invalid}>
                        <AInput
                          id={`setting-${setting.devicePropertyId}`}
                          name={`setting-${setting.devicePropertyId}`}
                          label={setting.devicePropertyName}
                          required
                          value={field.value}
                          onChange={field.onChange}
                          aria-invalid={fieldState.invalid}
                        />
                        {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                      </AField>
                    )}
                  />
                );
              }

              const selectOptions = parseSettingOptions(setting.valueSel || "");
              return (
                <Controller
                  key={setting.devicePropertyId}
                  name={`settings.${String(setting.devicePropertyId)}`}
                  control={form.control}
                  defaultValue=""
                  render={({ field }) => (
                    <ASelect
                      id={`setting-${setting.devicePropertyId}`}
                      name={`setting-${setting.devicePropertyId}`}
                      label={setting.devicePropertyName}
                      required
                      options={selectOptions}
                      value={field.value}
                      onChange={(val) => field.onChange(val)}
                      autoFillValue
                    />
                  )}
                />
              );
            })}
          </div>
        )}
      </div>
    )}

    {(showCtRating || isLoadingCtRating) && (
      <div className="flex flex-col gap-4 rounded-lg border border-slate-200 p-4">
        <Subtitle1 className="text-slate-900">{t("form.ctSetting")}</Subtitle1>
        {isLoadingCtRating ? (
          <SingleFieldSkeleton />
        ) : (
          <div className="w-full max-w-sm">
            <Controller
              name="ctRating"
              control={form.control}
              render={({ field }) => (
                <ASelect
                  id="ctRating"
                  name="ctRating"
                  label={t("form.rating")}
                  options={ctRatingOptions}
                  value={field.value}
                  onChange={(val) => field.onChange(val)}
                  autoFillValue
                  disabled={isUpdate}
                />
              )}
            />
          </div>
        )}
      </div>
    )}

    {(showParentDevice || isLoadingParents) && (
      <div className="flex flex-col gap-4 rounded-lg border border-slate-200 p-4">
        <Subtitle1 className="text-slate-900">{t("form.parentDevice")}</Subtitle1>
        {isLoadingParents ? (
          <SingleFieldSkeleton />
        ) : (
          <div className="w-full max-w-sm">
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
                  onChange={(val) => field.onChange(val)}
                  autoFillValue
                />
              )}
            />
          </div>
        )}
      </div>
    )}

    {isLoadingSampling && showSampling && (
      <div className="flex flex-col gap-4 rounded-lg border border-slate-200 p-4">
        <Subtitle1 className="text-slate-900">{t("form.samplingTime")}</Subtitle1>
        {isLoadingSampling ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full rounded-md" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                />
              )}
            />
          </div>
        )}
      </div>
    )}
  </>
);
