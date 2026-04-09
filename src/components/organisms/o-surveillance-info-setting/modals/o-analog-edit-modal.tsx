import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { analogFormSchema, type AnalogFormData } from "../o-surveillance-info-setting-schema";

import { ADialog } from "@/components/atoms/a-dialog";
import { ASelect } from "@/components/atoms/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { MAnalogFormFields } from "@/components/organisms/o-surveillance-info-setting/m-surveillance-form-fields";
import {
  isTimeOverlapping,
  normalizeEndTime,
  stripLeadingZeros,
} from "@/components/organisms/o-surveillance-info-setting/o-cycle-setting-utils";
import { EMPTY_DATA } from "@/lib/constants";
import { notification } from "@/lib/notification";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";
import { DisableCodeAnalog } from "@/types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultValues?: Partial<AnalogFormData> & { id?: string; disabled?: string };
  onSave: (data: AnalogFormData) => void;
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

export const OAnalogEditModal = ({
  open,
  onOpenChange,
  defaultValues,
  onSave,
  valueUnit = "",
}: Props) => {
  const { t, i18n } = useTranslation(["surveillance-info-setting", "common"]);

  const analogMessages = useSurveillanceInfoSettingStore(
    useShallow((s) => ({
      analogMessageAlertUpper: s.analogMessageAlertUpper,
      analogMessageAlertLower: s.analogMessageAlertLower,
    })),
  );

  const baseDefaultValues: AnalogFormData = React.useMemo(
    () => ({
      startHour: "00",
      startMinute: "00",
      endMinute: "00",
      upperLimitTrigger: "",
      upperLimitRestore: "",
      lowerLimitTrigger: "",
      lowerLimitRestore: "",
      ...defaultValues,
      upperLimitMessage:
        defaultValues?.upperLimitMessage || analogMessages?.analogMessageAlertUpper || "",
      lowerLimitMessage:
        defaultValues?.lowerLimitMessage || analogMessages?.analogMessageAlertLower || "",
      endHour: (defaultValues?.endHour === "24" ? "00" : defaultValues?.endHour || "00") as string,
    }),
    [defaultValues, analogMessages],
  );

  const { control, handleSubmit, reset, trigger, formState, getValues } = useForm<AnalogFormData>({
    resolver: (...args) => zodResolver(analogFormSchema(t))(...args),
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
      const errorFields = Object.keys(formState.errors) as (keyof AnalogFormData)[];
      if (errorFields.length > 0) {
        void trigger(errorFields);
      }
    }
  }, [i18n.language, open, trigger, formState.errors]);

  const activeRows = useSurveillanceInfoSettingStore((s) =>
    s.activeTab === "work" ? s.workRows : s.unworkRows,
  );

  const onSubmit = (data: AnalogFormData) => {
    if (
      !data.upperLimitTrigger &&
      !data.upperLimitRestore &&
      !data.lowerLimitTrigger &&
      !data.lowerLimitRestore
    ) {
      notification.warning(t("validation.analog.atLeastOneTriggerOrRestore"));
      return;
    }

    const isFilled = (val?: string) => val !== undefined && val !== "" && val !== EMPTY_DATA;

    /** Pair completeness: if one side is filled, the other must be too */
    const upperFilled = isFilled(data.upperLimitTrigger) || isFilled(data.upperLimitRestore);
    if (upperFilled && (!isFilled(data.upperLimitTrigger) || !isFilled(data.upperLimitRestore))) {
      notification.warning(
        !isFilled(data.upperLimitTrigger)
          ? t("validation.analog.reqUpperTrigger")
          : t("validation.analog.reqUpperRestore"),
      );
      return;
    }

    const lowerFilled = isFilled(data.lowerLimitTrigger) || isFilled(data.lowerLimitRestore);
    if (lowerFilled && (!isFilled(data.lowerLimitTrigger) || !isFilled(data.lowerLimitRestore))) {
      notification.warning(
        !isFilled(data.lowerLimitTrigger)
          ? t("validation.analog.reqLowerTrigger")
          : t("validation.analog.reqLowerRestore"),
      );
      return;
    }

    let hasError = false;

    const ut = parseFloat(data.upperLimitTrigger);
    const ur = parseFloat(data.upperLimitRestore);
    if (!isNaN(ut) && !isNaN(ur) && ut <= ur) {
      // setError("upperLimitTrigger", {
      //   type: "manual",
      //   message: t("validation.analog.upperTriggerGtRestore"),
      // });
      // setError("upperLimitRestore", {
      //   type: "manual",
      //   message: t("validation.analog.upperTriggerGtRestore"),
      // });
      notification.warning(t("validation.analog.upperTriggerGtRestore"));
      hasError = true;
    }

    const lt = parseFloat(data.lowerLimitTrigger);
    const lr = parseFloat(data.lowerLimitRestore);
    if (!isNaN(lt) && !isNaN(lr) && lt >= lr) {
      // setError("lowerLimitTrigger", {
      //   type: "manual",
      //   message: t("validation.analog.lowerTriggerLtRestore"),
      // });
      // setError("lowerLimitRestore", {
      //   type: "manual",
      //   message: t("validation.analog.lowerTriggerLtRestore"),
      // });
      notification.warning(t("validation.analog.lowerTriggerLtRestore"));
      hasError = true;
    }

    if (!isNaN(ur) && !isNaN(lr) && ur <= lr) {
      // setError("upperLimitRestore", {
      //   type: "manual",
      //   message: t("validation.analog.upperRestoreGtLowerRestore"),
      // });
      // setError("lowerLimitRestore", {
      //   type: "manual",
      //   message: t("validation.analog.upperRestoreGtLowerRestore"),
      // });
      notification.warning(t("validation.analog.upperRestoreGtLowerRestore"));
      hasError = true;
    }

    if (hasError) return;

    /**
     * Validate that user cannot clear values for levels
     * that have active control commands indicated by the disabled field.
     */
    const disabledStr = defaultValues?.disabled || "";
    if (disabledStr.trim()) {
      const disabledCodes = disabledStr
        .split("/")
        .map((c) => c.trim())
        .filter(Boolean);
      const levelToFields: Array<{
        code: string;
        messageField: keyof AnalogFormData;
        trigger: keyof AnalogFormData;
        restore: keyof AnalogFormData;
        fieldsText: string;
      }> = [
        {
          code: DisableCodeAnalog.UPPER_LIMIT,
          messageField: "upperLimitMessage",
          trigger: "upperLimitTrigger",
          restore: "upperLimitRestore",
          fieldsText: `${t("panel.analog.upperLimitTrigger")}／${t("panel.analog.upperLimitRestore")}`,
        },
        {
          code: DisableCodeAnalog.LOWER_LIMIT,
          messageField: "lowerLimitMessage",
          trigger: "lowerLimitTrigger",
          restore: "lowerLimitRestore",
          fieldsText: `${t("panel.analog.lowerLimitTrigger")}／${t("panel.analog.lowerLimitRestore")}`,
        },
      ];

      for (const { code, trigger, restore, fieldsText } of levelToFields) {
        if (
          disabledCodes.includes(code) &&
          // data[messageField]?.toString().trim() &&
          !data[trigger]?.toString()?.trim() &&
          !data[restore]?.toString()?.trim()
        ) {
          notification.error(t("validation.controlExistsCannotClearLevel", { fields: fieldsText }));
          return;
        }
      }
    }

    const parseData: AnalogFormData = {
      ...data,
      upperLimitRestore: stripLeadingZeros(data.upperLimitRestore),
      lowerLimitRestore: stripLeadingZeros(data.lowerLimitRestore),
      upperLimitTrigger: stripLeadingZeros(data.upperLimitTrigger),
      lowerLimitTrigger: stripLeadingZeros(data.lowerLimitTrigger),
    };

    onSave(parseData);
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
      // title={t("title.analogEdit")}
      cancelText={t("button.cancel", { ns: "common" })}
      confirmText={t("button.decide", { ns: "common" })}
      onConfirm={handlePreSubmit}
      className="md:max-w-[692px] max-w-2xl"
    >
      <form onSubmit={handlePreSubmit} className="flex flex-col gap-6">
        {/* Time section */}
        <div className="flex flex-col gap-y-4">
          <Subtitle1 className="font-bold text-slate-800">{t("panel.titleTime")}</Subtitle1>
          <div className="grid grid-cols-2 gap-x-8">
            {/* Start */}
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
            {/* End */}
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

        {/* Limit fields */}
        <MAnalogFormFields
          control={control}
          valueUnit={valueUnit}
          title={t("panel.analog.title2")}
          layout="modal"
        />
      </form>
    </ADialog>
  );
};
