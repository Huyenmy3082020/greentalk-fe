import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { demandFormSchema, type DemandFormData } from "../o-surveillance-info-setting-schema";

import { ADialog } from "@/components/atoms/a-dialog";
import { ASelect } from "@/components/atoms/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { MDemandFormFields } from "@/components/organisms/o-surveillance-info-setting/m-surveillance-form-fields";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultValues?: Partial<DemandFormData>;
  onSave: (data: DemandFormData) => void;
  valueUnit?: string;
};

/** Hour options 00-23 */
const HOUR_OPTIONS = Array.from({ length: 24 }).map((_, i) => {
  const val = i.toString().padStart(2, "0");
  return { label: val, value: val };
});

/** Minute options 00-59 */
const MINUTE_OPTIONS = Array.from({ length: 60 }).map((_, i) => {
  const val = i.toString().padStart(2, "0");
  return { label: val, value: val };
});

export const ODemandEditModal = ({
  open,
  onOpenChange,
  defaultValues,
  onSave,
  valueUnit = "",
}: Props) => {
  const { t, i18n } = useTranslation(["surveillance-info-setting", "common"]);

  const baseDefaultValues: DemandFormData = React.useMemo(
    () => ({
      startHour: "00",
      startMinute: "00",
      endHour: "00",
      endMinute: "00",
      targetValue: "",
      noteLightTrigger: "",
      noteLightRestore: "",
      noteHeavyTrigger: "",
      noteHeavyRestore: "",
      alertLightTrigger: "",
      alertLightRestore: "",
      alertHeavyTrigger: "",
      alertHeavyRestore: "",
      noteLightMessage: "",
      noteHeavyMessage: "",
      alertLightMessage: "",
      alertHeavyMessage: "",
      ...defaultValues,
    }),
    [defaultValues],
  );

  const { control, handleSubmit, reset, trigger, formState } = useForm<DemandFormData>({
    resolver: (...args) => zodResolver(demandFormSchema(t))(...args),
    defaultValues: baseDefaultValues,
  });

  React.useEffect(() => {
    if (open) {
      reset(baseDefaultValues);
    }
  }, [open, baseDefaultValues, reset]);

  const prevLangRef = React.useRef(i18n.language);
  /** Re-validate only fields that already have errors when modal is open */
  React.useEffect(() => {
    if (prevLangRef.current === i18n.language) return;
    prevLangRef.current = i18n.language;
    if (open) {
      const errorFields = Object.keys(formState.errors) as (keyof DemandFormData)[];
      if (errorFields.length > 0) {
        void trigger(errorFields);
      }
    }
  }, [i18n.language, open, trigger, formState.errors]);

  const onSubmit = (data: DemandFormData) => {
    onSave(data);
    onOpenChange(false);
  };

  return (
    <ADialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("title.demandEdit")}
      cancelText={t("button.cancel", { ns: "common" })}
      confirmText={t("button.save", { ns: "common" })}
      onConfirm={handleSubmit(onSubmit)}
      className="max-w-2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        {/* Time section */}
        <div className="flex flex-col gap-y-4">
          <Subtitle1 className="font-bold text-slate-800">{t("panel.applyTime")}</Subtitle1>
          <div className="grid grid-cols-2 gap-x-8">
            <div className="flex flex-col gap-y-2">
              <Body2 className="font-bold text-slate-800">{t("time.start")}</Body2>
              <div className="flex items-center gap-x-4">
                <Controller
                  name="startHour"
                  control={control}
                  render={({ field }) => (
                    <ASelect
                      {...field}
                      label={t("time.hour")}
                      options={HOUR_OPTIONS}
                      classNames={{ wrapper: "flex-1" }}
                    />
                  )}
                />
                <Controller
                  name="startMinute"
                  control={control}
                  render={({ field }) => (
                    <ASelect
                      {...field}
                      label={t("time.minute")}
                      options={MINUTE_OPTIONS}
                      classNames={{ wrapper: "flex-1" }}
                    />
                  )}
                />
              </div>
            </div>
            <div className="flex flex-col gap-y-2">
              <Body2 className="font-bold text-slate-800">{t("time.end")}</Body2>
              <div className="flex items-center gap-x-4">
                <Controller
                  name="endHour"
                  control={control}
                  render={({ field }) => (
                    <ASelect
                      {...field}
                      label={t("time.hour")}
                      options={HOUR_OPTIONS}
                      classNames={{ wrapper: "flex-1" }}
                    />
                  )}
                />
                <Controller
                  name="endMinute"
                  control={control}
                  render={({ field }) => (
                    <ASelect
                      {...field}
                      label={t("time.minute")}
                      options={MINUTE_OPTIONS}
                      classNames={{ wrapper: "flex-1" }}
                    />
                  )}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Values (target + trigger/restore pairs) */}
        <MDemandFormFields control={control} valueUnit={valueUnit} layout="modal" />
      </form>
    </ADialog>
  );
};
