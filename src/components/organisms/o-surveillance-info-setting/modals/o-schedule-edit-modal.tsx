import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { scheduleFormSchema, type ScheduleFormData } from "../o-surveillance-info-setting-schema";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";

import { ADialog } from "@/components/atoms/a-dialog";
import { ASelect } from "@/components/atoms/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { MScheduleFormFields } from "@/components/organisms/o-surveillance-info-setting/m-surveillance-form-fields";
import {
  isTimeOverlapping,
  normalizeEndTime,
} from "@/components/organisms/o-surveillance-info-setting/o-cycle-setting-utils";
import { EMPTY_DATA } from "@/lib/constants";
import { notification } from "@/lib/notification";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultValues?: Partial<ScheduleFormData> & { id?: string };
  onSave: (data: ScheduleFormData) => void;
  actionOptions?: ASelectOption<Record<string, unknown>>[];
  /** Value unit for Ao point type (e.g. "V") */
  valueUnit?: string;
  pointType: string;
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

export const OScheduleEditModal = ({
  open,
  onOpenChange,
  defaultValues,
  onSave,
  actionOptions = [],
  valueUnit = "",
  pointType,
}: Props) => {
  const { t, i18n } = useTranslation(["surveillance-info-setting", "common"]);

  const baseDefaultValues: ScheduleFormData = React.useMemo(
    () => ({
      startHour: "00",
      startMinute: "00",
      endMinute: "00",
      inTimeAction: "",
      endTimeAction: "",
      continuousLimitTime: EMPTY_DATA,
      ...defaultValues,
      endHour: (defaultValues?.endHour === "24" ? "00" : defaultValues?.endHour || "00") as string,
    }),
    [defaultValues],
  );

  const { control, handleSubmit, reset, trigger, formState, getValues } = useForm<ScheduleFormData>(
    {
      resolver: (...args) => zodResolver(scheduleFormSchema(t, pointType))(...args),
      defaultValues: baseDefaultValues,
    },
  );

  React.useEffect(() => {
    if (open) {
      reset(baseDefaultValues);
    }
  }, [open, baseDefaultValues, reset]);

  const prevLangRef = React.useRef(i18n.language);
  React.useEffect(() => {
    if (prevLangRef.current === i18n.language) return;
    prevLangRef.current = i18n.language;
    if (open) {
      const errorFields = Object.keys(formState.errors) as (keyof ScheduleFormData)[];
      if (errorFields.length > 0) {
        void trigger(errorFields);
      }
    }
  }, [i18n.language, open, trigger, formState.errors]);

  const activeRows = useSurveillanceInfoSettingStore((s) =>
    s.activeTab === "work" ? s.workRows : s.unworkRows,
  );

  const onSubmit = (data: ScheduleFormData) => {
    if (
      (!data.inTimeAction || data.inTimeAction === EMPTY_DATA) &&
      (!data.endTimeAction || data.endTimeAction === EMPTY_DATA)
    ) {
      notification.warning(t("validation.schedule.atLeastOneAction"));
      return;
    }

    const normalized = normalizeEndTime(
      data.startHour,
      data.startMinute,
      data.endHour,
      data.endMinute,
    );
    const finalData = { ...data, ...normalized };

    onSave(finalData);
    onOpenChange(false);
  };

  const handlePreSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const values = getValues();
    const normalized = normalizeEndTime(
      values.startHour,
      values.startMinute,
      values.endHour,
      values.endMinute,
    );
    if (isTimeOverlapping({ ...values, ...normalized }, activeRows, defaultValues?.id)) {
      notification.warning(t("validation.timeOverlap"));
      return;
    }
    void handleSubmit(onSubmit)(e);
  };

  return (
    <ADialog
      open={open}
      onOpenChange={onOpenChange}
      // title={t("title.scheduleEdit")}
      cancelText={t("button.cancel", { ns: "common" })}
      confirmText={t("button.decide", { ns: "common" })}
      onConfirm={handlePreSubmit}
      className="md:max-w-[692px] max-w-4xl"
    >
      <form onSubmit={handlePreSubmit} className="flex flex-col gap-6">
        {/* Time section */}
        <div className="flex flex-col gap-y-4">
          <Subtitle1 className="font-bold text-slate-800">{t("panel.titleTime")}</Subtitle1>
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
                      classNames={{ wrapper: "flex-1", label: "bg-white" }}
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
                      classNames={{ wrapper: "flex-1", label: "bg-white" }}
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
                      classNames={{ wrapper: "flex-1", label: "bg-white" }}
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
                      classNames={{ wrapper: "flex-1", label: "bg-white" }}
                    />
                  )}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Schedule fields */}
        <MScheduleFormFields
          pointType={pointType}
          control={control}
          actionOptions={actionOptions}
          valueUnit={valueUnit}
          idPrefix="modal-"
        />
      </form>
    </ADialog>
  );
};
