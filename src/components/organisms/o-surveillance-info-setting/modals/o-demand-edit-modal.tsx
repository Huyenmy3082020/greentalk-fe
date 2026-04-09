import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  demandFormSchema,
  validateDemandCrossFields,
  type DemandFormData,
} from "../o-surveillance-info-setting-schema";

import { ADialog } from "@/components/atoms/a-dialog";
import { ASelect } from "@/components/atoms/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { MDemandFormFields } from "@/components/organisms/o-surveillance-info-setting/m-surveillance-form-fields";
import {
  isTimeOverlapping,
  normalizeEndTime,
  stripLeadingZeros,
} from "@/components/organisms/o-surveillance-info-setting/o-cycle-setting-utils";
import { notification } from "@/lib/notification";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";
import { DisableCode } from "@/types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultValues?: Partial<DemandFormData> & { id?: string; disabled?: string };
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

  /**
   * Read global messages from store to use as fallback for message fields.
   * Messages are shared across all rows — row-level values override if present.
   */
  const globalNoteLightMsg = useSurveillanceInfoSettingStore((s) => s.demandMessageNoteLevelLight);
  const globalNoteHeavyMsg = useSurveillanceInfoSettingStore((s) => s.demandMessageNoteLevelHeavy);
  const globalAlertLightMsg = useSurveillanceInfoSettingStore(
    (s) => s.demandMessageAlertLevelLight,
  );
  const globalAlertHeavyMsg = useSurveillanceInfoSettingStore(
    (s) => s.demandMessageAlertLevelHeavy,
  );

  const baseDefaultValues: DemandFormData = React.useMemo(
    () => ({
      startHour: "00",
      startMinute: "00",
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
      ...defaultValues,
      noteLightMessage: defaultValues?.noteLightMessage || globalNoteLightMsg,
      noteHeavyMessage: defaultValues?.noteHeavyMessage || globalNoteHeavyMsg,
      alertLightMessage: defaultValues?.alertLightMessage || globalAlertLightMsg,
      alertHeavyMessage: defaultValues?.alertHeavyMessage || globalAlertHeavyMsg,
      endHour: (defaultValues?.endHour === "24" ? "00" : defaultValues?.endHour || "00") as string,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [defaultValues],
  );

  const { control, handleSubmit, reset, trigger, formState, getValues } = useForm<DemandFormData>({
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

  const activeRows = useSurveillanceInfoSettingStore((s) =>
    s.activeTab === "work" ? s.workRows : s.unworkRows,
  );

  const onSubmit = (data: DemandFormData) => {
    const crossFieldError = validateDemandCrossFields(data, t);
    if (crossFieldError) {
      notification.warning(crossFieldError);
      return;
    }

    /**
     * Validate that user cannot clear trigger/restore values for alert levels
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
        trigger: keyof DemandFormData;
        restore: keyof DemandFormData;
        fieldsText: string;
      }> = [
        {
          code: DisableCode.NOTE_LIGHT,
          trigger: "noteLightTrigger",
          restore: "noteLightRestore",
          fieldsText: `${t("panel.demand.noteLightTrigger")}／${t("panel.demand.noteLightRestore")}`,
        },
        {
          code: DisableCode.NOTE_HEAVY,
          trigger: "noteHeavyTrigger",
          restore: "noteHeavyRestore",
          fieldsText: `${t("panel.demand.noteHeavyTrigger")}／${t("panel.demand.noteHeavyRestore")}`,
        },
        {
          code: DisableCode.ALERT_LIGHT,
          trigger: "alertLightTrigger",
          restore: "alertLightRestore",
          fieldsText: `${t("panel.demand.alertLightTrigger")}／${t("panel.demand.alertLightRestore")}`,
        },
        {
          code: DisableCode.ALERT_HEAVY,
          trigger: "alertHeavyTrigger",
          restore: "alertHeavyRestore",
          fieldsText: `${t("panel.demand.alertHeavyTrigger")}／${t("panel.demand.alertHeavyRestore")}`,
        },
      ];

      for (const { code, trigger, restore, fieldsText } of levelToFields) {
        if (
          disabledCodes.includes(code) &&
          (!data[trigger]?.toString().trim() || !data[restore]?.toString().trim())
        ) {
          notification.error(t("validation.controlExistsCannotClearLevel", { fields: fieldsText }));
          return;
        }
      }
    }

    const parseData: DemandFormData = {
      ...data,
      targetValue: stripLeadingZeros(data.targetValue),
      noteLightTrigger: stripLeadingZeros(data.noteLightTrigger),
      noteLightRestore: stripLeadingZeros(data.noteLightRestore),
      noteHeavyTrigger: stripLeadingZeros(data.noteHeavyTrigger),
      noteHeavyRestore: stripLeadingZeros(data.noteHeavyRestore),
      alertLightTrigger: stripLeadingZeros(data.alertLightTrigger),
      alertLightRestore: stripLeadingZeros(data.alertLightRestore),
      alertHeavyTrigger: stripLeadingZeros(data.alertHeavyTrigger),
      alertHeavyRestore: stripLeadingZeros(data.alertHeavyRestore),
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
      cancelText={t("button.cancel", { ns: "common" })}
      confirmText={t("button.decide", { ns: "common" })}
      onConfirm={handlePreSubmit}
      className="md:max-w-[789px] max-w-2xl"
    >
      <form onSubmit={handlePreSubmit} className="flex flex-col gap-6">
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
