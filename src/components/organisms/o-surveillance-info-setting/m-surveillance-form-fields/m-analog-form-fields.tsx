import { type Control, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { AnalogFormData } from "@/components/organisms/o-surveillance-info-setting/o-surveillance-info-setting-schema";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";

type FormLayout = "panel" | "modal";

interface MAnalogFormFieldsProps {
  control: Control<AnalogFormData>;
  valueUnit?: string;
  layout?: FormLayout;
  title?: string;
}

/**
 * Description: Shared form fields for Analog surveillance (upper/lower limit trigger/restore).
 * Reused in both the Add panel and the Edit modal.
 * @param {MAnalogFormFieldsProps} props - Form control, value unit, and layout mode
 * @returns {JSX.Element} Analog form fields
 */
export const MAnalogFormFields = ({
  control,
  valueUnit = "",
  layout = "panel",
  title,
}: MAnalogFormFieldsProps) => {
  const { t } = useTranslation("surveillance-info-setting");

  const isModal = layout === "modal";

  if (isModal) {
    /**
     * Modal layout — flat 2x2 grid matching Figma:
     * Row 1: 上限発生値 | 下限発生値
     * Row 2: 上限復旧値 | 下限復旧値
     */
    return (
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{title}</Subtitle1>

        <div className="grid grid-cols-2 gap-4">
          {/* Row 1: Triggers */}
          <Controller
            name="upperLimitTrigger"
            control={control}
            rules={{ deps: ["upperLimitRestore"] }}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <div className="flex items-end gap-x-2">
                  <AInput
                    id="modal-analog-upperLimitTrigger"
                    label={t("panel.analog.upperLimitTrigger")}
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                    classNames={{ wrapper: "flex-1", label: "bg-white" }}
                  />
                  {valueUnit && (
                    <Body2 className="text-foreground pb-2.5 shrink-0">{valueUnit}</Body2>
                  )}
                </div>
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
          <Controller
            name="lowerLimitTrigger"
            control={control}
            rules={{ deps: ["lowerLimitRestore"] }}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <div className="flex items-end gap-x-2">
                  <AInput
                    id="modal-analog-lowerLimitTrigger"
                    label={t("panel.analog.lowerLimitTrigger")}
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                    classNames={{ wrapper: "flex-1", label: "bg-white" }}
                  />
                  {valueUnit && (
                    <Body2 className="text-foreground pb-2.5 shrink-0">{valueUnit}</Body2>
                  )}
                </div>
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />

          {/* Row 2: Restores */}
          <Controller
            name="upperLimitRestore"
            control={control}
            rules={{ deps: ["upperLimitTrigger"] }}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <div className="flex items-end gap-x-2">
                  <AInput
                    id="modal-analog-upperLimitRestore"
                    label={t("panel.analog.upperLimitRestore")}
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                    classNames={{ wrapper: "flex-1", label: "bg-white" }}
                  />
                  {valueUnit && (
                    <Body2 className="text-foreground pb-2.5 shrink-0">{valueUnit}</Body2>
                  )}
                </div>
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
          <Controller
            name="lowerLimitRestore"
            control={control}
            rules={{ deps: ["lowerLimitTrigger"] }}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <div className="flex items-end gap-x-2">
                  <AInput
                    id="modal-analog-lowerLimitRestore"
                    label={t("panel.analog.lowerLimitRestore")}
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                    classNames={{ wrapper: "flex-1", label: "bg-white" }}
                  />
                  {valueUnit && (
                    <Body2 className="text-foreground pb-2.5 shrink-0">{valueUnit}</Body2>
                  )}
                </div>
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
        </div>
      </div>
    );
  }

  /* Panel layout: vertical single-column */
  return (
    <div className="flex flex-col gap-y-4 bg-white p-4 rounded-xl">
      <Subtitle1 className="font-bold text-slate-800">{title}</Subtitle1>
      <div className="flex flex-col gap-y-4">
        <Controller
          name="upperLimitTrigger"
          control={control}
          rules={{ deps: ["upperLimitRestore"] }}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <div className="flex items-end gap-x-2">
                <AInput
                  id="upperLimitTrigger"
                  name="upperLimitTrigger"
                  label={t("panel.analog.upperLimitTrigger")}
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                  classNames={{ wrapper: "flex-1", label: "bg-white" }}
                />
                {valueUnit && (
                  <Body2 className="text-foreground pb-2.5 shrink-0">{valueUnit}</Body2>
                )}
              </div>
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />
        <Controller
          name="upperLimitRestore"
          control={control}
          rules={{ deps: ["upperLimitTrigger"] }}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <div className="flex items-end gap-x-2">
                <AInput
                  id="upperLimitRestore"
                  name="upperLimitRestore"
                  label={t("panel.analog.upperLimitRestore")}
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                  classNames={{ wrapper: "flex-1", label: "bg-white" }}
                />
                {valueUnit && (
                  <Body2 className="text-foreground pb-2.5 shrink-0">{valueUnit}</Body2>
                )}
              </div>
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />
        <Controller
          name="lowerLimitTrigger"
          control={control}
          rules={{ deps: ["lowerLimitRestore"] }}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <div className="flex items-end gap-x-2">
                <AInput
                  id="lowerLimitTrigger"
                  name="lowerLimitTrigger"
                  label={t("panel.analog.lowerLimitTrigger")}
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                  classNames={{ wrapper: "flex-1", label: "bg-white" }}
                />
                {valueUnit && (
                  <Body2 className="text-foreground pb-2.5 shrink-0">{valueUnit}</Body2>
                )}
              </div>
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />
        <Controller
          name="lowerLimitRestore"
          control={control}
          rules={{ deps: ["lowerLimitTrigger"] }}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <div className="flex items-end gap-x-2">
                <AInput
                  id="lowerLimitRestore"
                  name="lowerLimitRestore"
                  label={t("panel.analog.lowerLimitRestore")}
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                  classNames={{ wrapper: "flex-1", label: "bg-white" }}
                />
                {valueUnit && (
                  <Body2 className="text-foreground pb-2.5 shrink-0">{valueUnit}</Body2>
                )}
              </div>
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />
      </div>
    </div>
  );
};
