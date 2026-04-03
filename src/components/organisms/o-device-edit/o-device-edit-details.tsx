import { endOfYear } from "date-fns";
import { Controller, type UseFormReturn } from "react-hook-form";

import type { DeviceEditFormData } from "./o-device-edit-schema";

import { ADatePicker } from "@/components/atoms/a-date-picker";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";

interface ODeviceEditDetailsProps {
  form: UseFormReturn<DeviceEditFormData>;
  t: (key: string) => string;
}

export const ODeviceEditDetails = ({ form, t }: ODeviceEditDetailsProps) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch  bg-white p-4">
    <Controller
      name="serialNumber"
      control={form.control}
      render={({ field, fieldState }) => (
        <AField data-invalid={fieldState.invalid}>
          <AInput
            id="serialNumber"
            name="serialNumber"
            label={t("form.serialNumber")}
            placeholder={t("form.serialNumber")}
            aria-invalid={fieldState.invalid}
            value={field.value}
            onChange={field.onChange}
            classNames={{
              label: "bg-white",
            }}
          />

          {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
        </AField>
      )}
    />
    <Controller
      name="purchaseDate"
      control={form.control}
      render={({ field }) => (
        <ADatePicker
          id="purchaseDate"
          label={t("form.purchaseDate")}
          classNames={{
            wrapper: "h-full w-full ",
            label: "bg-white",
          }}
          className="h-[44px] w-full"
          selected={field.value ?? undefined}
          onSelect={(date) => field.onChange(date)}
          disabledDay={{ after: endOfYear(new Date()) }}
          required={false}
        />
      )}
    />
  </div>
);
