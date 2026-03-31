import {
  type Control,
  Controller,
  type ControllerFieldState,
  type ControllerRenderProps,
} from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { ScheduleFormData } from "@/components/organisms/o-surveillance-info-setting/o-surveillance-info-setting-schema";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";
import { PointType } from "@/types";

interface MScheduleFormFieldsProps {
  control: Control<ScheduleFormData>;
  actionOptions?: ASelectOption<Record<string, unknown>>[];
  valueUnit?: string;
  idPrefix?: string;
  pointType?: string;
}

const CONTINUOUS_LIMIT_TIME_OPTIONS: ASelectOption<Record<string, unknown>>[] = [
  { label: " ", value: EMPTY_DATA },
  ...Array.from({ length: 60 }).map((_, i) => {
    const val = (i + 1).toString();
    return { label: val, value: val };
  }),
];

/**
 * Description: Shared form fields for Schedule surveillance (inTimeAction, endTimeAction, continuousLimitTime).
 * Matches Figma: single column layout, each field on its own row.
 * @param {MScheduleFormFieldsProps} props - Form control and action dropdown options
 * @returns {JSX.Element} Schedule form fields
 */
export const MScheduleFormFields = ({
  control,
  actionOptions = [],
  valueUnit = "",
  idPrefix = "",
  pointType,
}: MScheduleFormFieldsProps) => {
  const { t } = useTranslation("surveillance-info-setting");
  const renderInTimeActionInput = (
    field: ControllerRenderProps<ScheduleFormData, "inTimeAction">,
    fieldState: ControllerFieldState,
  ) => {
    if (pointType === PointType.DO || pointType === PointType.AO_ENUM) {
      return (
        <ASelect
          id={`${idPrefix}schedule-inTimeAction`}
          label={t("panel.schedule.inTimeAction")}
          options={actionOptions}
          value={field.value}
          onChange={field.onChange}
          classNames={{ wrapper: "w-full", label: "bg-white" }}
        />
      );
    }
    return (
      <div className="flex items-end gap-x-2">
        <AInput
          id={`${idPrefix}schedule-inTimeAction`}
          label={t("panel.schedule.inTimeAction")}
          value={field.value}
          onChange={field.onChange}
          aria-invalid={fieldState.invalid}
          classNames={{ wrapper: "flex-1", label: "bg-white" }}
        />
        {valueUnit && <Body2 className="text-foreground pb-2.5 shrink-0">{valueUnit}</Body2>}
      </div>
    );
  };

  const renderEndTimeActionInput = (
    field: ControllerRenderProps<ScheduleFormData, "endTimeAction">,
    fieldState: ControllerFieldState,
  ) => {
    if (pointType === PointType.DO || pointType === PointType.AO_ENUM) {
      return (
        <ASelect
          id={`${idPrefix}schedule-endTimeAction`}
          label={t("panel.schedule.endTimeAction")}
          options={actionOptions}
          value={field.value}
          onChange={field.onChange}
          classNames={{ wrapper: "w-full", label: "bg-white" }}
        />
      );
    }
    return (
      <div className="flex items-end gap-x-2">
        <AInput
          id={`${idPrefix}schedule-endTimeAction`}
          label={t("panel.schedule.endTimeAction")}
          value={field.value}
          onChange={field.onChange}
          aria-invalid={fieldState.invalid}
          classNames={{ wrapper: "flex-1", label: "bg-white" }}
        />
        {valueUnit && <Body2 className="text-foreground pb-2.5 shrink-0">{valueUnit}</Body2>}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-y-4">
      <Controller
        name="inTimeAction"
        control={control}
        render={({ field, fieldState }) => (
          <AField data-invalid={fieldState.invalid}>
            {renderInTimeActionInput(field, fieldState)}
            {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
          </AField>
        )}
      />

      <Controller
        name="endTimeAction"
        control={control}
        render={({ field, fieldState }) => (
          <AField data-invalid={fieldState.invalid}>
            {renderEndTimeActionInput(field, fieldState)}
            {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
          </AField>
        )}
      />

      <Controller
        name="continuousLimitTime"
        control={control}
        render={({ field }) => (
          <div className="flex items-end gap-x-2">
            <ASelect
              id={`${idPrefix}schedule-continuousLimitTime`}
              label={t("panel.schedule.continuousLimitTime")}
              options={CONTINUOUS_LIMIT_TIME_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              classNames={{ wrapper: "flex-1", label: "bg-white" }}
              clearable
              onClear={() => field.onChange(CONTINUOUS_LIMIT_TIME_OPTIONS[0].value)}
            />
            <Body2 className="text-foreground pb-2.5 shrink-0">{t("panel.schedule.minute")}</Body2>
          </div>
        )}
      />
    </div>
  );
};
