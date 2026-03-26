import React from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useShallow } from "zustand/shallow";

import {
  surveillanceTermBasicSchema,
  type SurveillanceTermBasicFormData,
} from "./o-surveillance-term-basic-schema";
import { useSurveillanceTermContext } from "./o-surveillance-term-provider";
import {
  getScheduleCycleConfig,
  getSurveillanceTermAverageOptions,
  getSurveillanceTermBasicInfo,
  getSurveillanceTermBasicPopupTitle,
  getSurveillanceTermCycleOptions,
  getSurveillanceTermMaskOptions,
  getSurveillanceTermPointOptions,
  getSurveillanceTermUnitOptions,
  getUpdateSurveillanceTermBasicInfoRequest,
} from "./o-surveillance-term.helper";

import { ADialog } from "@/components/atoms/a-dialog";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { useI18nForm } from "@/hooks";
import { cn } from "@/lib/utils";
import { useSurveillanceTermDetailMutations } from "@/services/hooks";
import { useSurveillanceTermStore } from "@/stores/surveillance-term.store";
import { SurveillanceTermType } from "@/types";

export const OSurveillanceTermBasicPopup = () => {
  const navigate = useNavigate();
  const { t } = useTranslation("surveillance-term");
  const { basicInfo, setBasicInfo } = useSurveillanceTermStore(
    useShallow((state) => ({
      basicInfo: state.basicInfo,
      setBasicInfo: state.setBasicInfo,
    })),
  );

  const { termDetail, surveillanceType, periodYear, setOpenBasicPopup } =
    useSurveillanceTermContext();

  const { updateBasicInfo, isUpdatingBasicInfo } = useSurveillanceTermDetailMutations();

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
    () => getSurveillanceTermAverageOptions(t, termDetail?.demandAverageBeanList),
    [t, termDetail?.demandAverageBeanList],
  );
  const cycleOptions = React.useMemo(
    () => getSurveillanceTermCycleOptions(t, termDetail?.cycleList),
    [termDetail?.cycleList, t],
  );

  const defaultValues = React.useMemo(
    () => getSurveillanceTermBasicInfo(termDetail),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const form = useI18nForm<SurveillanceTermBasicFormData>({
    schema: surveillanceTermBasicSchema(t),
    defaultValues,
    shouldFocusError: false,
    mode: "onChange",
  });

  const cycleValue = form.watch("cycle");

  const scheduleCycleOptions = React.useMemo(() => {
    const config = getScheduleCycleConfig(t);
    return Object.values(config);
  }, [t]);

  const maskOptions = React.useMemo(() => {
    return getSurveillanceTermMaskOptions(t, cycleValue);
  }, [t, cycleValue]);

  const handleSubmit = async (data: SurveillanceTermBasicFormData) => {
    if (!termDetail?.periodGroupId) {
      setBasicInfo?.(data);
      setOpenBasicPopup?.(false);
      return;
    }

    const request = getUpdateSurveillanceTermBasicInfoRequest({
      termDetail,
      formData: data,
      periodYear,
    });
    await updateBasicInfo(request, {
      onSuccess: () => {
        setBasicInfo?.(data);
      },
      onSettled: () => {
        setOpenBasicPopup?.(false);
      },
    });
  };

  const handleCancel = () => {
    const confirmedName = termDetail?.periodGroupName || basicInfo?.periodGroupName;
    if (!confirmedName) {
      navigate(-1);
    } else {
      setOpenBasicPopup?.(false);
    }
  };

  const periodGroupNameRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (!basicInfo) return;
    form.reset(basicInfo);
  }, [form, basicInfo]);

  React.useEffect(() => {
    if (periodGroupNameRef.current) {
      periodGroupNameRef.current.blur();
    }
  }, []);
  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} id="surveillance-term-basic-popup">
      <ADialog
        open
        disableOutsideClick
        onOpenChange={setOpenBasicPopup}
        title={title}
        onCancel={handleCancel}
        confirmButtonProps={{
          form: "surveillance-term-basic-popup",
          type: "submit",
          loading: isUpdatingBasicInfo,
          disabled: isUpdatingBasicInfo,
        }}
        cancelButtonProps={{
          disabled: isUpdatingBasicInfo,
        }}
        className={cn("w-[80vw] sm:max-w-[789px]")}
        confirmText={t("button.save", { ns: "common" })}
      >
        <div className="space-y-4 bg-slate-50 p-4 rounded-md">
          {/* ── 監視名称 (tất cả loại) ── */}
          <Controller
            name="periodGroupName"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid} autoFocus={false}>
                <AInput
                  {...field}
                  ref={periodGroupNameRef}
                  label={t("field.surName")}
                  placeholder={t("field.surName")}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  classNames={{
                    label: "bg-slate-50",
                  }}
                  autoFocus={false}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />

          {surveillanceType === SurveillanceTermType.SCHEDULE_CYCLE && (
            <Controller
              name="scheduleCycleType"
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
                        form.setValue("dispScheduleCycleName", options?.label);
                      }
                    }}
                    classNames={{
                      label: "bg-slate-50",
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
                  name="cycle"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <AField data-invalid={fieldState.invalid}>
                      <ASelect
                        {...field}
                        label={t("field.cycle")}
                        placeholder={t("field.cycle")}
                        id={field.name}
                        disabled={!!termDetail?.periodGroupId}
                        options={cycleOptions}
                        aria-invalid={fieldState.invalid}
                        onChange={(value: string) => {
                          field.onChange(value);
                          form.setValue("maskTime", "0");
                        }}
                        classNames={{
                          label: "bg-slate-50",
                        }}
                      />
                      {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                    </AField>
                  )}
                />

                {/* マスク時間 — options thay đổi theo cycle */}
                <Controller
                  name="maskTime"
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
                        classNames={{
                          label: "bg-slate-50",
                        }}
                      />
                      {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                    </AField>
                  )}
                />

                {/* デマンド用単位 */}
                <Controller
                  name="demandUnitId"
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
                          form.setValue("dispDemandUnitName", options?.label);
                        }}
                        classNames={{
                          label: "bg-slate-50",
                        }}
                      />
                      {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                    </AField>
                  )}
                />
              </div>

              <Controller
                name="demandAiId"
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
                        form.setValue("dispDemandAiName", options?.label);
                      }}
                      classNames={{
                        label: "bg-slate-50",
                      }}
                    />
                    {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                  </AField>
                )}
              />

              <Controller
                name="averageCalculationId"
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
                        form.setValue("dispAverageCalculationName", options?.label);
                      }}
                      classNames={{
                        label: "bg-slate-50",
                      }}
                    />
                    {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                  </AField>
                )}
              />
            </>
          )}
        </div>
      </ADialog>
    </form>
  );
};
