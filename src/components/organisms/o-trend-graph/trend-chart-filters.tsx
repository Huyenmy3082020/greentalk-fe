import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { ScaleFormValues } from "./trend-chart-schema";
import type { TrendYGroupMode } from "./trend-chart.types";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input/a-input";
import { ASelect } from "@/components/atoms/a-select/a-select";

interface TrendChartFiltersProps {
  scaleMode: string;
  isManual: boolean;
  scaleForm: UseFormReturn<ScaleFormValues>;
  yGroupMode: TrendYGroupMode;
  onScaleModeChange: (value: string) => void;
  onScaleBlur: () => void;
  onGraduationChange: (value: string) => void;
}

/**
 * Thanh filter biểu đồ: Scale (Auto/Manual), Max/Min inputs, Graduation
 */
export const TrendChartFilters = ({
  scaleMode,
  isManual,
  scaleForm,
  yGroupMode,
  onScaleModeChange,
  onScaleBlur,
  onGraduationChange,
}: TrendChartFiltersProps) => {
  const { t } = useTranslation("trend-graph");

  const scaleOptions = [
    { value: "auto", label: t("auto") },
    { value: "manual", label: t("manual") },
  ];
  const graduationOptions = [
    { value: "byPoint", label: t("byPoint") },
    { value: "byUnit", label: t("byUnit") },
  ];

  return (
    <div className="flex items-start gap-4 flex-wrap justify-between rounded-lg border border-border bg-white px-5 py-4">
      <div className="flex items-start gap-4">
        <ASelect
          label={t("scale")}
          options={scaleOptions}
          value={scaleMode}
          onChange={onScaleModeChange}
          size="md"
          className="lg:w-[250px] w-[150px]"
          classNames={{ wrapper: "w-auto", label: "bg-white" }}
        />
        <Controller
          control={scaleForm.control}
          name="maxValue"
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid} className="gap-1 w-auto">
              <AInput
                {...field}
                onBlur={() => {
                  field.onBlur();
                  onScaleBlur();
                }}
                label={t("maxValue")}
                variant="md"
                className="w-[120px]"
                classNames={{ wrapper: "w-auto", label: "bg-white" }}
                disabled={!isManual}
                placeholder={isManual ? "Max" : ""}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.error && (
                <AFieldError className="!w-[120px]">{fieldState.error.message}</AFieldError>
              )}
            </AField>
          )}
        />
        <Controller
          control={scaleForm.control}
          name="minValue"
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid} className="gap-1 w-auto">
              <AInput
                {...field}
                onBlur={() => {
                  field.onBlur();
                  onScaleBlur();
                }}
                label={t("minValue")}
                variant="md"
                className="w-[120px]"
                classNames={{ wrapper: "w-auto", label: "bg-white" }}
                disabled={!isManual}
                placeholder={isManual ? "Min" : ""}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.error && (
                <AFieldError className="!w-[120px]">{fieldState.error.message}</AFieldError>
              )}
            </AField>
          )}
        />
      </div>
      <div className="flex-1 lg:flex items-center justify-center hidden">
        <div className="w-px h-[40px] bg-border" />
      </div>
      <ASelect
        label={t("graduation")}
        options={graduationOptions}
        value={yGroupMode === "unit" ? "byUnit" : "byPoint"}
        onChange={onGraduationChange}
        size="md"
        className="lg:w-[250px] w-[150px]"
        classNames={{ wrapper: "w-auto", label: "bg-white" }}
      />
    </div>
  );
};
