import { Controller, type UseFormReturn } from "react-hook-form";

import type { DeviceEditFormData } from "./o-device-edit-schema";
import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Skeleton } from "@/components/ui/skeleton";

interface ODeviceEditSelectsProps {
  form: UseFormReturn<DeviceEditFormData>;
  t: (key: string) => string;
  makerOptions: ASelectOption[];
  deviceTypeOptions: ASelectOption[];
  productOptions: ASelectOption[];
  isLoadingMakers: boolean;
  isLoadingDeviceTypes: boolean;
  isLoadingInfoByType: boolean;
  handleMakerChange: (value: string) => void;
  handleTypeChange: (value: string) => void;
  handleProductChange: (value: string) => void;
  isUpdate?: boolean;
}

export const ODeviceEditSelects = ({
  form,
  t,
  makerOptions,
  deviceTypeOptions,
  productOptions,
  isLoadingMakers,
  isLoadingDeviceTypes,
  isLoadingInfoByType,
  handleMakerChange,
  handleTypeChange,
  handleProductChange,
  isUpdate,
}: ODeviceEditSelectsProps) => {
  return (
    <>
      <div className="flex flex-col gap-4 rounded-lg bg-white p-4  md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Controller
            name="deviceName"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <AInput
                  id="deviceName"
                  name="deviceName"
                  label={t("deviceName")}
                  placeholder={t("deviceName")}
                  required
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                  classNames={{
                    label: "bg-white",
                  }}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />

          {isLoadingMakers ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ) : (
            <Controller
              name="deviceMakerId"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <ASelect
                    id="deviceMakerId"
                    name="deviceMakerId"
                    label={t("makerName")}
                    placeholder={t("makerName")}
                    required
                    options={makerOptions}
                    value={field.value}
                    onChange={(val) => handleMakerChange(val)}
                    disabled={isUpdate}
                    classNames={{
                      label: "bg-white",
                    }}
                  />
                  {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                </AField>
              )}
            />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isLoadingDeviceTypes ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ) : (
            <Controller
              name="deviceTypeId"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <ASelect
                    id="deviceTypeId"
                    name="deviceTypeId"
                    label={t("form.deviceType")}
                    placeholder={t("form.deviceType")}
                    required
                    options={deviceTypeOptions}
                    value={field.value}
                    onChange={(val) => handleTypeChange(val)}
                    disabled={isUpdate}
                    classNames={{
                      label: "bg-white",
                    }}
                  />
                  {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                </AField>
              )}
            />
          )}

          {isLoadingInfoByType ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ) : (
            <Controller
              name="deviceInfoId"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <ASelect
                    id="deviceInfoId"
                    name="deviceInfoId"
                    label={t("deviceProductNameResult")}
                    placeholder={t("deviceProductNameResult")}
                    required
                    options={productOptions}
                    value={field.value}
                    onChange={(val) => handleProductChange(val)}
                    disabled={isUpdate}
                    classNames={{
                      label: "bg-white",
                    }}
                  />
                  {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                </AField>
              )}
            />
          )}
        </div>
      </div>
    </>
  );
};
