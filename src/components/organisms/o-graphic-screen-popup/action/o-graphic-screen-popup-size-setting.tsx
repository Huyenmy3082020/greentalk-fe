"use client";

import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { preventInvalidNumberInput } from "../helper/o-graphic-screen-popup-graph-helper";
import { AExpandableSetting } from "../o-graphic-screen-popup-expandable";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { LabelClassName } from "@/types";

interface SizeSettingSectionProps<TFormValues extends FieldValues> {
  size?: boolean;
  setSize?: (value: boolean) => void;
  control: Control<TFormValues>;
  widthName: Path<TFormValues>;
  heightName: Path<TFormValues>;
  widthLabel: string;
  heightLabel: string;
}

export function SizeSettingSection<TFormValues extends FieldValues>({
  size,
  setSize,
  control,
  widthName,
  heightName,
  widthLabel,
  heightLabel,
}: SizeSettingSectionProps<TFormValues>) {
  const { t } = useTranslation("graphic");

  return (
    <AExpandableSetting
      title={t("text.label.sizeSpecification")}
      checked={size ?? true}
      onCheckedChange={setSize ?? (() => {})}
    >
      <div className="grid grid-cols-[1fr_auto_1fr] gap-6 items-start">
        <Controller
          name={widthName}
          control={control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <AInput
                label={widthLabel}
                value={field.value}
                inputMode="numeric"
                type="number"
                aria-invalid={fieldState.invalid}
                onChange={(e) => field.onChange(e.target.value)}
                onKeyDown={preventInvalidNumberInput}
                classNames={LabelClassName}
              />

              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />

        <div className="w-px bg-gray-300 self-stretch" />

        <Controller
          name={heightName}
          control={control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <AInput
                label={heightLabel}
                inputMode="numeric"
                type="number"
                value={field.value}
                onKeyDown={preventInvalidNumberInput}
                aria-invalid={fieldState.invalid}
                onChange={(e) => field.onChange(e.target.value)}
                classNames={LabelClassName}
              />

              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />
      </div>
    </AExpandableSetting>
  );
}
