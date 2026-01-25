import React from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { PointInfo } from "@/types/point-info.types";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { FieldGroup } from "@/components/ui/field";

interface Props {
  form: UseFormReturn<PointInfo>;
}
export const OSoftPointStartingTime = ({ form }: Props) => {
  const { t } = useTranslation("point-info-edit");
  const samplingFlag = form.watch("samplingFlag");
  const calcInterval = form.watch("calcInterval");
  console.log("samplingFlag", samplingFlag);

  const startingTimeConfig = React.useMemo(() => {
    if (samplingFlag !== "1") {
      return { show: false, showMinute: false, showSecond: false };
    }

    const intervalValue = calcInterval || 0;

    return {
      show: true,
      showMinute: intervalValue > 60,
      showSecond: true,
    };
  }, [samplingFlag, calcInterval]);

  if (!startingTimeConfig.show) return null;
  return (
    <FieldGroup>
      <div className="grid grid-cols-2 gap-4">
        {startingTimeConfig.showMinute && (
          <Controller
            name="startingMinute"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <AInput
                  type="number"
                  min={0}
                  max={59}
                  label={t("fields.minute")}
                  name={field.name}
                  value={field.value ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    field.onChange(val === "" ? undefined : Number(val));
                  }}
                />
                {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
              </AField>
            )}
          />
        )}

        {/* Second - Luôn hiển thị khi sampling enabled */}
        {startingTimeConfig.showSecond && (
          <Controller
            name="startingSecond"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <AInput
                  type="number"
                  min={0}
                  max={59}
                  label={t("fields.second")}
                  name={field.name}
                  value={field.value ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    field.onChange(val === "" ? undefined : Number(val));
                  }}
                />
                {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
              </AField>
            )}
          />
        )}
      </div>
    </FieldGroup>
  );
};
