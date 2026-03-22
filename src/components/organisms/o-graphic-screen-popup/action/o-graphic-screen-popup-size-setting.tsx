"use client";

import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { AExpandableSetting } from "../o-graphic-screen-popup-expandable";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { LabelClassName } from "@/types";

interface SizeSettingSectionProps<TFormValues extends FieldValues> {
  size?: boolean;
  setSize?: (value: boolean) => void;
  showExpandable?: boolean;
  control: Control<TFormValues>;
  widthName: Path<TFormValues>;
  heightName: Path<TFormValues>;
  widthLabel: string;
  heightLabel: string;
}

export function SizeSettingSection<TFormValues extends FieldValues>({
  size,
  setSize,
  showExpandable = true,
  control,
  widthName,
  heightName,
  widthLabel,
  heightLabel,
}: SizeSettingSectionProps<TFormValues>) {
  const { t } = useTranslation("graphic");

  const content = (
    <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-6">
      <Controller
        name={widthName}
        control={control}
        render={({ field, fieldState }) => (
          <div className="flex items-start gap-2">
            <div className="flex-1">
              <AField data-invalid={fieldState.invalid}>
                <AInput
                  label={widthLabel}
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={(e) => field.onChange(e.target.value)}
                  classNames={showExpandable ? LabelClassName : undefined}
                />

                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            </div>

            <span className="text-sm self-center">px</span>
          </div>
        )}
      />

      <div className="w-px bg-gray-300 self-stretch" />

      <Controller
        name={heightName}
        control={control}
        render={({ field, fieldState }) => (
          <div className="flex items-start gap-2">
            <div className="flex-1">
              <AField data-invalid={fieldState.invalid}>
                <AInput
                  label={heightLabel}
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={(e) => field.onChange(e.target.value)}
                  classNames={showExpandable ? LabelClassName : undefined}
                />

                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            </div>

            <span className="text-sm self-center">px</span>
          </div>
        )}
      />
    </div>
  );

  if (!showExpandable) {
    return content;
  }

  return (
    <AExpandableSetting
      title={t("text.label.sizeSpecification")}
      checked={size ?? true}
      onCheckedChange={setSize ?? (() => {})}
    >
      {content}
    </AExpandableSetting>
  );
}
