import React from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import {
  surveillanceTermBasicSchema,
  type SurveillanceTermBasicFormData,
} from "./o-surveillance-term-basic-schema";
import { useSurveillanceTermContext } from "./o-surveillance-term-provider";
import {
  getSurveillanceTermAverageOptions,
  getSurveillanceTermBasicInfo,
  getSurveillanceTermBasicPopupTitle,
  getSurveillanceTermCycleOptions,
  getSurveillanceTermMaskOptions,
  getSurveillanceTermPointOptions,
  getSurveillanceTermUnitOptions,
} from "./o-surveillance-term.helper";

import { ADialog } from "@/components/atoms/a-dialog";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { useI18nForm } from "@/hooks";
import { cn } from "@/lib/utils";
import { ScheduleCycle, SurveillanceTermType } from "@/types";

export const OSurveillanceTermBasicPopup = () => {
  const navigate = useNavigate();
  const { t } = useTranslation("surveillance-term");
  const { termDetail, surveillanceType, openBasicPopup, setOpenBasicPopup, onBasicInfoChange } =
    useSurveillanceTermContext();

  const title = React.useMemo(() => {
    if (!termDetail?.surveillanceType) return "";
    return getSurveillanceTermBasicPopupTitle(
      t,
      termDetail.surveillanceType,
      termDetail.scheduleCycleType,
    );
  }, [t, termDetail]);

  const unitOptions = React.useMemo(
    () => getSurveillanceTermUnitOptions(termDetail?.unitBeanList),
    [termDetail?.unitBeanList],
  );
  const pointOptions = React.useMemo(
    () => getSurveillanceTermPointOptions(termDetail?.pointInfoBeanList),
    [termDetail?.pointInfoBeanList],
  );
  const demandAverageOptions = React.useMemo(
    () => getSurveillanceTermAverageOptions(termDetail?.demandAverageBeanList),
    [termDetail?.demandAverageBeanList],
  );
  const cycleOptions = React.useMemo(
    () => getSurveillanceTermCycleOptions(t, termDetail?.cycleList),
    [termDetail?.cycleList, t],
  );

  const form = useI18nForm<SurveillanceTermBasicFormData>({
    schema: surveillanceTermBasicSchema(t),
    defaultValues: getSurveillanceTermBasicInfo(termDetail),
    mode: "onChange",
  });

  const cycleValue = form.watch("regCycle");

  const scheduleCycleOptions = React.useMemo(() => {
    return [
      { value: ScheduleCycle.CYCLE, label: t("field.cycle") },
      { value: ScheduleCycle.SCHEDULE, label: t("field.schedule") },
    ];
  }, [t]);

  const maskOptions = React.useMemo(() => {
    return getSurveillanceTermMaskOptions(t, cycleValue);
  }, [t, cycleValue]);

  const handleSubmit = (data: SurveillanceTermBasicFormData) => {
    onBasicInfoChange?.(data);
    setOpenBasicPopup?.(false);
  };

  const handleCancel = () => {
    const surName = form.getValues("regSurName");
    if (!surName) {
      // onBack?.();
      navigate(-1);
    } else {
      setOpenBasicPopup?.(false);
    }
  };

  React.useEffect(() => {
    if (termDetail) {
      form.reset(getSurveillanceTermBasicInfo(termDetail));
    }
  }, [form, termDetail]);

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} id="surveillance-term-basic-popup">
      <ADialog
        open={openBasicPopup}
        disableOutsideClick
        onOpenChange={setOpenBasicPopup}
        title={title}
        onCancel={handleCancel}
        confirmButtonProps={{
          form: "surveillance-term-basic-popup",
          type: "submit",
        }}
        className={cn("w-[80vw] sm:max-w-[789px]")}
      >
        {/* ── 監視名称 (tất cả loại) ── */}
        <Controller
          name="regSurName"
          control={form.control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <AInput
                {...field}
                label={t("field.surName")}
                placeholder={t("field.surName")}
                id={field.name}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />

        {surveillanceType === SurveillanceTermType.SCHEDULE_CYCLE && (
          <Controller
            name="regScheduleCycleType"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  {...field}
                  label={t("field.scheduleCycleType")}
                  placeholder={t("field.scheduleCycleType")}
                  id={field.name}
                  disabled={!!termDetail?.scheduleCycleType}
                  options={scheduleCycleOptions}
                  aria-invalid={fieldState.invalid}
                  onChange={(value: string, options) => {
                    field.onChange(value);
                    if (options) {
                      form.setValue("regScheduleCycleTypeName", options?.label);
                    }
                  }}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
        )}

        {surveillanceType === SurveillanceTermType.DEMAND && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 ">
              {/* サイクル */}
              <Controller
                name="regCycle"
                control={form.control}
                render={({ field, fieldState }) => (
                  <AField data-invalid={fieldState.invalid}>
                    <ASelect
                      {...field}
                      label={t("field.cycle")}
                      placeholder={t("field.cycle")}
                      id={field.name}
                      // disabled={isLocked}
                      options={cycleOptions}
                      aria-invalid={fieldState.invalid}
                      onChange={(value: string) => {
                        field.onChange(value);
                        form.setValue("regMask", "0");
                      }}
                    />
                    {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                  </AField>
                )}
              />

              {/* マスク時間 — options thay đổi theo cycle */}
              <Controller
                name="regMask"
                control={form.control}
                render={({ field, fieldState }) => (
                  <AField data-invalid={fieldState.invalid}>
                    <ASelect
                      {...field}
                      label={t("field.mask")}
                      placeholder={t("field.mask")}
                      id={field.name}
                      options={maskOptions}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                  </AField>
                )}
              />

              {/* デマンド用単位 */}
              <Controller
                name="regDemandUnit"
                control={form.control}
                render={({ field, fieldState }) => (
                  <AField data-invalid={fieldState.invalid}>
                    <ASelect
                      {...field}
                      label={t("field.demandUnit")}
                      placeholder={t("field.demandUnit")}
                      id={field.name}
                      options={unitOptions}
                      aria-invalid={fieldState.invalid}
                      onChange={(value: string, options) => {
                        field.onChange(value);
                        if (options) {
                          form.setValue("regDemandUnitName", options.label);
                        }
                      }}
                    />
                    {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                  </AField>
                )}
              />
            </div>

            <Controller
              name="regUseAi"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <ASelect
                    {...field}
                    clearable
                    label={t("field.useAi")}
                    placeholder={t("field.useAi")}
                    id={field.name}
                    options={pointOptions}
                    aria-invalid={fieldState.invalid}
                    onChange={(value: string, options) => {
                      field.onChange(value);
                      if (options) {
                        form.setValue("regUseAiName", options.label);
                      }
                    }}
                  />
                  {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                </AField>
              )}
            />

            <Controller
              name="regAverageCalculation"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <ASelect
                    {...field}
                    clearable
                    label={t("field.averageCalculation")}
                    placeholder={t("field.averageCalculation")}
                    id={field.name}
                    options={demandAverageOptions}
                    aria-invalid={fieldState.invalid}
                    onChange={(value: string, options) => {
                      field.onChange(value);
                      if (options) {
                        form.setValue("regAverageCalculationName", options.label);
                      }
                    }}
                  />
                  {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                </AField>
              )}
            />
          </>
        )}
      </ADialog>
    </form>
  );
};
