import { type Control, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { CycleFormData } from "@/components/organisms/o-surveillance-info-setting/o-surveillance-info-setting-schema";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";

interface MCycleFormFieldsProps {
  control: Control<CycleFormData>;
  actionOptions?: ASelectOption<Record<string, unknown>>[];
  isSelectControl?: boolean;
  valueUnit?: string;
  idPrefix?: string;
}

const LIMIT_TIME_OPTIONS: ASelectOption<Record<string, unknown>>[] = [
  { label: " ", value: EMPTY_DATA },
  ...Array.from({ length: 60 }).map((_, i) => ({
    label: (i + 1).toString(),
    value: (i + 1).toString(),
  })),
];

/**
 * Description: Shared form fields for Cycle surveillance control inputs (inTimeAction, endTimeAction, continuousLimitTime).
 * Renders as Select or Input depending on point type.
 * Reused in both the Add panel and the Edit modal.
 * @param {MCycleFormFieldsProps} props - Form control, action options, control type flag, value unit
 * @returns {JSX.Element} Cycle control form fields
 */
export const MCycleFormFields = ({
  control,
  actionOptions = [],
  isSelectControl = true,
  valueUnit = "",
  idPrefix = "",
}: MCycleFormFieldsProps) => {
  const { t } = useTranslation("surveillance-info-setting");

  return (
    <div className="flex flex-col gap-y-4 bg-white p-4 rounded-xl">
      {/* In-Time Action */}
      <Controller
        name="inTimeAction"
        control={control}
        render={({ field, fieldState }) => (
          <AField data-invalid={fieldState.invalid}>
            {isSelectControl ? (
              <ASelect
                id={`${idPrefix}inTimeAction`}
                name="inTimeAction"
                label={t("panel.schedule.inTimeAction")}
                value={field.value}
                onChange={field.onChange}
                options={actionOptions}
                classNames={{
                  label: "bg-white",
                }}
              />
            ) : (
              <div className="flex items-end gap-x-2">
                <AInput
                  id={`${idPrefix}inTimeAction`}
                  name="inTimeAction"
                  label={t("panel.schedule.inTimeAction")}
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                  classNames={{ wrapper: "flex-1" }}
                />
                {valueUnit && (
                  <Body2 className="text-foreground pb-2.5 shrink-0">{valueUnit}</Body2>
                )}
              </div>
            )}
            {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
          </AField>
        )}
      />

      {/* End-Time Action */}
      <Controller
        name="endTimeAction"
        control={control}
        render={({ field, fieldState }) => (
          <AField data-invalid={fieldState.invalid}>
            {isSelectControl ? (
              <ASelect
                id={`${idPrefix}endTimeAction`}
                name="endTimeAction"
                label={t("panel.schedule.endTimeAction")}
                value={field.value}
                onChange={field.onChange}
                options={actionOptions}
                classNames={{
                  label: "bg-white",
                }}
              />
            ) : (
              <div className="flex items-end gap-x-2">
                <AInput
                  id={`${idPrefix}endTimeAction`}
                  name="endTimeAction"
                  label={t("panel.schedule.endTimeAction")}
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                  classNames={{ wrapper: "flex-1" }}
                />
                {valueUnit && (
                  <Body2 className="text-foreground pb-2.5 shrink-0">{valueUnit}</Body2>
                )}
              </div>
            )}
            {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
          </AField>
        )}
      />

      {/* Continuous Limit Time */}
      <Controller
        name="continuousLimitTime"
        control={control}
        render={({ field, fieldState }) => (
          <AField data-invalid={fieldState.invalid}>
            <div className="flex items-end gap-x-2">
              <ASelect
                id={`${idPrefix}continuousLimitTime`}
                name="continuousLimitTime"
                label={t("panel.schedule.continuousLimitTime")}
                value={field.value}
                onChange={field.onChange}
                options={LIMIT_TIME_OPTIONS}
                classNames={{ wrapper: "flex-1", label: "bg-white" }}
                clearable
                onClear={() => field.onChange(LIMIT_TIME_OPTIONS[0].value)}
              />
              <Body2 className="text-foreground pb-2.5 shrink-0">
                {t("panel.schedule.minute")}
              </Body2>
            </div>
            {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
          </AField>
        )}
      />
    </div>
  );
};
