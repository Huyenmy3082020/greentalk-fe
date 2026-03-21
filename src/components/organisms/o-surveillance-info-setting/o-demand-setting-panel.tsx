import { zodResolver } from "@hookform/resolvers/zod";
import { nanoid } from "nanoid";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { demandFormSchema, type DemandFormData } from "./o-surveillance-info-setting-schema";

import type { DemandRow } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";

export const ODemandSettingPanel = () => {
  const { t } = useTranslation("surveillance-info-setting");
  const addRow = useSurveillanceInfoSettingStore((s) => s.addRow);

  const schema = demandFormSchema(t);
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DemandFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      startHour: "08",
      startMinute: "00",
      endHour: "10",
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
    },
  });

  const hourOptions = Array.from({ length: 24 }).map((_, i) => {
    const val = i.toString().padStart(2, "0");
    return { label: val, value: val };
  });

  const minuteOptions = Array.from({ length: 60 }).map((_, i) => {
    const val = i.toString().padStart(2, "0");
    return { label: val, value: val };
  });

  const onAdd = (data: DemandFormData) => {
    const row: DemandRow = {
      id: nanoid(),
      ...data,
      noteLightMessage: data.noteLightMessage ?? "",
      noteHeavyMessage: data.noteHeavyMessage ?? "",
      alertLightMessage: data.alertLightMessage ?? "",
      alertHeavyMessage: data.alertHeavyMessage ?? "",
    };
    addRow(row);
    reset();
  };

  return (
    <div className="flex-1 flex flex-col gap-y-6 bg-white overflow-y-auto pr-2 pb-2">
      {/* Target Value */}
      <div className="flex flex-col gap-y-1">
        <AInput
          label={t("panel.demand.targetValue")}
          {...register("targetValue")}
          aria-invalid={!!errors.targetValue}
        />
        <AFieldError errors={[errors.targetValue]} />
      </div>

      {/* Time */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{t("panel.applyTime")}</Subtitle1>
        <div className="flex flex-col gap-y-4">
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
                    options={hourOptions}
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
                    options={minuteOptions}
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
                    options={hourOptions}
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
                    options={minuteOptions}
                    classNames={{ wrapper: "flex-1" }}
                  />
                )}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Monitoring Levels */}
      <div className="flex flex-col gap-y-6">
        {/* Note Light */}
        <div className="flex flex-col gap-y-4">
          <Subtitle1 className="font-bold text-slate-800">{t("panel.demand.noteLight")}</Subtitle1>
          <div className="flex items-center gap-x-4">
            <AInput
              label={t("panel.demand.trigger")}
              {...register("noteLightTrigger")}
              aria-invalid={!!errors.noteLightTrigger}
            />
            <AInput
              label={t("panel.demand.restore")}
              {...register("noteLightRestore")}
              aria-invalid={!!errors.noteLightRestore}
            />
          </div>
          <AFieldError errors={[errors.noteLightTrigger, errors.noteLightRestore]} />
          <AInput
            label={t("panel.demand.message")}
            {...register("noteLightMessage")}
            aria-invalid={!!errors.noteLightMessage}
          />
          <AFieldError errors={[errors.noteLightMessage]} />
        </div>

        {/* Note Heavy */}
        <div className="flex flex-col gap-y-4">
          <Subtitle1 className="font-bold text-slate-800">{t("panel.demand.noteHeavy")}</Subtitle1>
          <div className="flex items-center gap-x-4">
            <AInput
              label={t("panel.demand.trigger")}
              {...register("noteHeavyTrigger")}
              aria-invalid={!!errors.noteHeavyTrigger}
            />
            <AInput
              label={t("panel.demand.restore")}
              {...register("noteHeavyRestore")}
              aria-invalid={!!errors.noteHeavyRestore}
            />
          </div>
          <AFieldError errors={[errors.noteHeavyTrigger, errors.noteHeavyRestore]} />
          <AInput
            label={t("panel.demand.message")}
            {...register("noteHeavyMessage")}
            aria-invalid={!!errors.noteHeavyMessage}
          />
          <AFieldError errors={[errors.noteHeavyMessage]} />
        </div>

        {/* Alert Light */}
        <div className="flex flex-col gap-y-4">
          <Subtitle1 className="font-bold text-slate-800">{t("panel.demand.alertLight")}</Subtitle1>
          <div className="flex items-center gap-x-4">
            <AInput
              label={t("panel.demand.trigger")}
              {...register("alertLightTrigger")}
              aria-invalid={!!errors.alertLightTrigger}
            />
            <AInput
              label={t("panel.demand.restore")}
              {...register("alertLightRestore")}
              aria-invalid={!!errors.alertLightRestore}
            />
          </div>
          <AFieldError errors={[errors.alertLightTrigger, errors.alertLightRestore]} />
          <AInput
            label={t("panel.demand.message")}
            {...register("alertLightMessage")}
            aria-invalid={!!errors.alertLightMessage}
          />
          <AFieldError errors={[errors.alertLightMessage]} />
        </div>

        {/* Alert Heavy */}
        <div className="flex flex-col gap-y-4">
          <Subtitle1 className="font-bold text-slate-800">{t("panel.demand.alertHeavy")}</Subtitle1>
          <div className="flex items-center gap-x-4">
            <AInput
              label={t("panel.demand.trigger")}
              {...register("alertHeavyTrigger")}
              aria-invalid={!!errors.alertHeavyTrigger}
            />
            <AInput
              label={t("panel.demand.restore")}
              {...register("alertHeavyRestore")}
              aria-invalid={!!errors.alertHeavyRestore}
            />
          </div>
          <AFieldError errors={[errors.alertHeavyTrigger, errors.alertHeavyRestore]} />
          <AInput
            label={t("panel.demand.message")}
            {...register("alertHeavyMessage")}
            aria-invalid={!!errors.alertHeavyMessage}
          />
          <AFieldError errors={[errors.alertHeavyMessage]} />
        </div>

        <div className="flex justify-end mt-2">
          <AButton
            className="bg-green-600 hover:bg-green-700 text-white min-w-[100px]"
            onClick={handleSubmit(onAdd)}
          >
            {t("button.add")}
          </AButton>
        </div>
      </div>
    </div>
  );
};
