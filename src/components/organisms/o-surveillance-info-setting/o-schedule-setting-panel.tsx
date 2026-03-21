import { zodResolver } from "@hookform/resolvers/zod";
import { nanoid } from "nanoid";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { scheduleFormSchema, type ScheduleFormData } from "./o-surveillance-info-setting-schema";

import type { ScheduleRow } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { AFieldError } from "@/components/atoms/a-field";
import { ASelect } from "@/components/atoms/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";

/** Mock control actions — will be replaced by API master data */
const MOCK_ACTIONS = [
  { label: "全点停止", value: "stop-all" },
  { label: "全点復帰", value: "restore-all" },
];

export const OScheduleSettingPanel = () => {
  const { t } = useTranslation("surveillance-info-setting");
  const addRow = useSurveillanceInfoSettingStore((s) => s.addRow);

  const schema = scheduleFormSchema(t);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ScheduleFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      startHour: "08",
      startMinute: "00",
      endHour: "10",
      endMinute: "00",
      inTimeAction: "",
      endTimeAction: "",
      continuousLimitTime: "60",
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

  const onAdd = (data: ScheduleFormData) => {
    const row: ScheduleRow = {
      id: nanoid(),
      ...data,
    };
    addRow(row);
    reset();
  };

  return (
    <div className="flex-1 flex flex-col gap-y-6 bg-white overflow-y-auto pr-2 pb-2">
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

      {/* Control Configuration */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{t("panel.schedule.title")}</Subtitle1>

        <div className="flex flex-col gap-y-4">
          <Controller
            name="inTimeAction"
            control={control}
            render={({ field }) => (
              <ASelect
                {...field}
                label={t("panel.schedule.inTimeAction")}
                options={MOCK_ACTIONS}
                clearable
              />
            )}
          />
          <Controller
            name="endTimeAction"
            control={control}
            render={({ field }) => (
              <ASelect
                {...field}
                label={t("panel.schedule.endTimeAction")}
                options={MOCK_ACTIONS}
                clearable
              />
            )}
          />
          <AFieldError errors={[errors.inTimeAction, errors.endTimeAction]} />

          <Controller
            name="continuousLimitTime"
            control={control}
            render={({ field }) => (
              <ASelect
                {...field}
                label={t("panel.schedule.continuousLimitTime")}
                options={[
                  { label: "30分", value: "30" },
                  { label: "60分", value: "60" },
                  { label: "90分", value: "90" },
                  { label: "120分", value: "120" },
                ]}
              />
            )}
          />
          <AFieldError errors={[errors.continuousLimitTime]} />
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
