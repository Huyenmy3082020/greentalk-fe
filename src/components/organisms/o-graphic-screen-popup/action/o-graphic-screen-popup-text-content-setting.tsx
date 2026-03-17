"use client";

import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";

interface TextContentSettingSectionProps<TFormValues extends FieldValues> {
  control: Control<TFormValues>;
  textName: Path<TFormValues>;

  textLabel: string;
  textPlaceholder?: string;

  textSize: string | null;
  setTextSize: (value: string) => void;
  textSizeLabel: string;
  textSizePlaceholder?: string;
  textSizeOptions: AMultiSelectOption[];

  suffix?: string;
}

export function TextContentSettingSection<TFormValues extends FieldValues>({
  control,
  textName,
  textLabel,
  textPlaceholder,
  textSize,
  setTextSize,
  textSizeLabel,
  textSizePlaceholder,
  textSizeOptions,
  suffix = "px",
}: TextContentSettingSectionProps<TFormValues>) {
  return (
    <div className="grid grid-cols-[1fr_140px] gap-6 items-start min-h-[72px]">
      <Controller
        name={textName}
        control={control}
        render={({ field, fieldState }) => (
          <AField data-invalid={fieldState.invalid}>
            <AInput
              label={textLabel}
              placeholder={textPlaceholder ?? textLabel}
              value={field.value}
              aria-invalid={fieldState.invalid}
              onChange={(e) => field.onChange(e.target.value)}
            />

            {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
          </AField>
        )}
      />

      <div className="flex items-start gap-2">
        <ASelect
          value={textSize}
          onChange={setTextSize}
          label={textSizeLabel}
          placeholder={textSizePlaceholder ?? textSizeLabel}
          options={textSizeOptions}
        />
        <span className="text-sm self-center">{suffix}</span>
      </div>
    </div>
  );
}
