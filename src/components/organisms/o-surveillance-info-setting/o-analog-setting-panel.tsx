import { zodResolver } from "@hookform/resolvers/zod";
import { nanoid } from "nanoid";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { analogFormSchema, type AnalogFormData } from "./o-surveillance-info-setting-schema";

import type { AnalogRow } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";

export const OAnalogSettingPanel = () => {
  const { t } = useTranslation("surveillance-info-setting");
  const addRow = useSurveillanceInfoSettingStore((s) => s.addRow);

  const schema = analogFormSchema(t);
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AnalogFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      startHour: "08",
      startMinute: "00",
      endHour: "10",
      endMinute: "00",
      upperLimitTrigger: "",
      upperLimitRestore: "",
      lowerLimitTrigger: "",
      lowerLimitRestore: "",
      upperLimitMessage: "",
      lowerLimitMessage: "",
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

  const onAdd = (data: AnalogFormData) => {
    const row: AnalogRow = {
      id: nanoid(),
      ...data,
      upperLimitMessage: data.upperLimitMessage ?? "",
      lowerLimitMessage: data.lowerLimitMessage ?? "",
    };
    addRow(row);
    reset();
  };

  return (
    <div className="flex-1 flex flex-col gap-y-6 bg-white overflow-y-auto pr-2 pb-2">
      {/* Messages */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{t("panel.analog.messageTitle")}</Subtitle1>
        <div className="flex flex-col gap-y-4">
          <AInput
            label={t("panel.analog.upperLimitMessage")}
            defaultValue=""
            {...register("upperLimitMessage")}
            aria-invalid={!!errors.upperLimitMessage}
          />
          <AFieldError errors={[errors.upperLimitMessage]} />

          <AInput
            label={t("panel.analog.lowerLimitMessage")}
            defaultValue=""
            {...register("lowerLimitMessage")}
            aria-invalid={!!errors.lowerLimitMessage}
          />
          <AFieldError errors={[errors.lowerLimitMessage]} />
        </div>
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

      {/* Limits */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{t("panel.analog.title")}</Subtitle1>
        <div className="flex flex-col gap-y-4">
          <AInput
            label={t("panel.analog.upperLimitTrigger")}
            {...register("upperLimitTrigger")}
            aria-invalid={!!errors.upperLimitTrigger}
            classNames={{ wrapper: "flex-1" }}
          />
          <AFieldError errors={[errors.upperLimitTrigger]} />

          <AInput
            label={t("panel.analog.upperLimitRestore")}
            {...register("upperLimitRestore")}
            aria-invalid={!!errors.upperLimitRestore}
            classNames={{ wrapper: "flex-1" }}
          />
          <AFieldError errors={[errors.upperLimitRestore]} />

          <AInput
            label={t("panel.analog.lowerLimitTrigger")}
            {...register("lowerLimitTrigger")}
            aria-invalid={!!errors.lowerLimitTrigger}
            classNames={{ wrapper: "flex-1" }}
          />
          <AFieldError errors={[errors.lowerLimitTrigger]} />

          <AInput
            label={t("panel.analog.lowerLimitRestore")}
            {...register("lowerLimitRestore")}
            aria-invalid={!!errors.lowerLimitRestore}
            classNames={{ wrapper: "flex-1" }}
          />
          <AFieldError errors={[errors.lowerLimitRestore]} />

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
    </div>
  );
};
