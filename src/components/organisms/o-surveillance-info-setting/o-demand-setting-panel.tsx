import { zodResolver } from "@hookform/resolvers/zod";
import { nanoid } from "nanoid";
import React, { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/react/shallow";

import { isTimeOverlapping, normalizeEndTime } from "./o-cycle-setting-utils";
import { demandFormSchema, type DemandFormData } from "./o-surveillance-info-setting-schema";

import type { DemandRow } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { ASelect } from "@/components/atoms/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { MDemandFormFields } from "@/components/organisms/o-surveillance-info-setting/m-surveillance-form-fields";
import { notification } from "@/lib/notification";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";

interface ODemandSettingPanelProps {
  valueUnit?: string;
  messageOptions?: { label: string; value: string }[];
  selectedRow?: DemandRow | null;
}

export const ODemandSettingPanel = ({
  valueUnit = "",
  messageOptions = [],
  selectedRow,
}: ODemandSettingPanelProps) => {
  const { t, i18n } = useTranslation(["surveillance-info-setting", "common", "point-group"]);
  const addRow = useSurveillanceInfoSettingStore((s) => s.addRow);
  const updateRow = useSurveillanceInfoSettingStore((s) => s.updateRow);
  const clearSelection = useSurveillanceInfoSettingStore((s) => s.clearSelection);
  const setDemandMessages = useSurveillanceInfoSettingStore((s) => s.setDemandMessages);
  const globalMessages = useSurveillanceInfoSettingStore(
    useShallow((s) => ({
      noteLightMessage: s.demandMessageNoteLevelLight,
      noteHeavyMessage: s.demandMessageNoteLevelHeavy,
      alertLightMessage: s.demandMessageAlertLevelLight,
      alertHeavyMessage: s.demandMessageAlertLevelHeavy,
    })),
  );

  const defaultEmptyValues: DemandFormData = {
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
    noteLightMessage: globalMessages.noteLightMessage,
    noteHeavyMessage: globalMessages.noteHeavyMessage,
    alertLightMessage: globalMessages.alertLightMessage,
    alertHeavyMessage: globalMessages.alertHeavyMessage,
  };

  const { control, handleSubmit, reset, trigger, formState } = useForm<DemandFormData>({
    mode: "onChange",
    resolver: (...args) => zodResolver(demandFormSchema(t))(...args),
    defaultValues: defaultEmptyValues,
  });

  const prevLangRef = React.useRef(i18n.language);
  /** Re-validate only fields that already have errors when user switches language */
  useEffect(() => {
    if (prevLangRef.current === i18n.language) return;
    prevLangRef.current = i18n.language;
    const errorFields = Object.keys(formState.errors) as (keyof DemandFormData)[];
    if (errorFields.length > 0) {
      void trigger(errorFields);
    }
  }, [i18n.language, trigger, formState.errors]);

  const noteLightMessage = useWatch({ control, name: "noteLightMessage" });
  const noteHeavyMessage = useWatch({ control, name: "noteHeavyMessage" });
  const alertLightMessage = useWatch({ control, name: "alertLightMessage" });
  const alertHeavyMessage = useWatch({ control, name: "alertHeavyMessage" });

  useEffect(() => {
    setDemandMessages({
      noteLevelLight: noteLightMessage ?? "",
      noteLevelHeavy: noteHeavyMessage ?? "",
      alertLevelLight: alertLightMessage ?? "",
      alertLevelHeavy: alertHeavyMessage ?? "",
    });
  }, [noteLightMessage, noteHeavyMessage, alertLightMessage, alertHeavyMessage, setDemandMessages]);

  useEffect(() => {
    if (selectedRow) {
      reset({
        startHour: selectedRow.startHour,
        startMinute: selectedRow.startMinute,
        endHour: selectedRow.endHour,
        endMinute: selectedRow.endMinute,
        targetValue: selectedRow.targetValue,
        noteLightTrigger: selectedRow.noteLightTrigger,
        noteLightRestore: selectedRow.noteLightRestore,
        noteHeavyTrigger: selectedRow.noteHeavyTrigger,
        noteHeavyRestore: selectedRow.noteHeavyRestore,
        alertLightTrigger: selectedRow.alertLightTrigger,
        alertLightRestore: selectedRow.alertLightRestore,
        alertHeavyTrigger: selectedRow.alertHeavyTrigger,
        alertHeavyRestore: selectedRow.alertHeavyRestore,
        noteLightMessage: selectedRow.noteLightMessage || globalMessages.noteLightMessage,
        noteHeavyMessage: selectedRow.noteHeavyMessage || globalMessages.noteHeavyMessage,
        alertLightMessage: selectedRow.alertLightMessage || globalMessages.alertLightMessage,
        alertHeavyMessage: selectedRow.alertHeavyMessage || globalMessages.alertHeavyMessage,
      });
    } else {
      reset({
        ...defaultEmptyValues,
        noteLightMessage: globalMessages.noteLightMessage,
        noteHeavyMessage: globalMessages.noteHeavyMessage,
        alertLightMessage: globalMessages.alertLightMessage,
        alertHeavyMessage: globalMessages.alertHeavyMessage,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRow, reset]);

  const hourOptions = Array.from({ length: 24 }).map((_, i) => {
    const val = i.toString().padStart(2, "0");
    return { label: val, value: val };
  });

  const minuteOptions = Array.from({ length: 60 }).map((_, i) => {
    const val = i.toString().padStart(2, "0");
    return { label: val, value: val };
  });

  const activeRows = useSurveillanceInfoSettingStore((s) =>
    s.activeTab === "work" ? s.workRows : s.unworkRows,
  );

  const onSubmit = (data: DemandFormData) => {
    // ─── Cross-field comparison validations (shown as notifications) ───
    const pairs = [
      { trigger: data.noteLightTrigger, restore: data.noteLightRestore },
      { trigger: data.noteHeavyTrigger, restore: data.noteHeavyRestore },
      { trigger: data.alertLightTrigger, restore: data.alertLightRestore },
      { trigger: data.alertHeavyTrigger, restore: data.alertHeavyRestore },
    ];

    for (const pair of pairs) {
      if (pair.trigger && pair.restore) {
        const triggerVal = parseFloat(pair.trigger);
        const restoreVal = parseFloat(pair.restore);
        if (!isNaN(triggerVal) && !isNaN(restoreVal) && triggerVal < restoreVal) {
          notification.warning(t("validation.demand.triggerGeRestore"));
          return;
        }
      }
    }

    const values = [
      { key: "noteLightTrigger", val: parseFloat(data.noteLightTrigger) },
      { key: "noteHeavyTrigger", val: parseFloat(data.noteHeavyTrigger) },
      { key: "alertLightTrigger", val: parseFloat(data.alertLightTrigger) },
      { key: "alertHeavyTrigger", val: parseFloat(data.alertHeavyTrigger) },
    ].filter((v) => !isNaN(v.val));

    for (let i = 1; i < values.length; i++) {
      if (values[i].val <= values[i - 1].val) {
        notification.warning(t("validation.demand.crossLevel"));
        return;
      }
    }
    // ─────────────────────────────────────────────────────────────

    const normalized = normalizeEndTime(
      data.startHour,
      data.startMinute,
      data.endHour,
      data.endMinute,
    );
    const finalData = { ...data, ...normalized };

    /** Check time range overlap */
    if (isTimeOverlapping(finalData, activeRows, selectedRow?.id ?? null)) {
      notification.warning(t("validation.timeOverlap"));
      return;
    }

    if (selectedRow) {
      updateRow(selectedRow.id, {
        ...finalData,
        noteLightMessage: finalData.noteLightMessage ?? "",
        noteHeavyMessage: finalData.noteHeavyMessage ?? "",
        alertLightMessage: finalData.alertLightMessage ?? "",
        alertHeavyMessage: finalData.alertHeavyMessage ?? "",
      });
      clearSelection();
    } else {
      const row: DemandRow = {
        id: nanoid(),
        periodId: "",
        ...finalData,
        noteLightMessage: finalData.noteLightMessage ?? "",
        noteHeavyMessage: finalData.noteHeavyMessage ?? "",
        alertLightMessage: finalData.alertLightMessage ?? "",
        alertHeavyMessage: finalData.alertHeavyMessage ?? "",
      };
      addRow(row);
      reset(defaultEmptyValues);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-y-6 pr-2 pb-2">
      {/* Section 1 — Messages (4 Select) */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{t("panel.demand.messageTitle")}</Subtitle1>
        <div className="flex flex-col gap-y-4 bg-white p-4 rounded-xl">
          <Controller
            name="noteLightMessage"
            control={control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  id="noteLightMessage"
                  name="noteLightMessage"
                  label={t("panel.demand.noteLightMessage")}
                  value={field.value}
                  onChange={field.onChange}
                  options={messageOptions}
                  classNames={{ wrapper: "w-full", label: "bg-white" }}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
          <Controller
            name="noteHeavyMessage"
            control={control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  id="noteHeavyMessage"
                  name="noteHeavyMessage"
                  label={t("panel.demand.noteHeavyMessage")}
                  value={field.value}
                  onChange={field.onChange}
                  options={messageOptions}
                  classNames={{ wrapper: "w-full", label: "bg-white" }}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
          <Controller
            name="alertLightMessage"
            control={control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  id="alertLightMessage"
                  name="alertLightMessage"
                  label={t("panel.demand.alertLightMessage")}
                  value={field.value}
                  onChange={field.onChange}
                  options={messageOptions}
                  classNames={{ wrapper: "w-full", label: "bg-white" }}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
          <Controller
            name="alertHeavyMessage"
            control={control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  id="alertHeavyMessage"
                  name="alertHeavyMessage"
                  label={t("panel.demand.alertHeavyMessage")}
                  value={field.value}
                  onChange={field.onChange}
                  options={messageOptions}
                  classNames={{ wrapper: "w-full", label: "bg-white" }}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
        </div>
      </div>

      {/* Section 2 — Time */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{t("panel.titleTime")}</Subtitle1>
        <div className="flex flex-col gap-y-4 bg-white p-4 rounded-xl">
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
                    options={minuteOptions}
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
                    options={hourOptions}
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
                    options={minuteOptions}
                    classNames={{ wrapper: "flex-1", label: "bg-white" }}
                  />
                )}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section 3 — Values (target + trigger/restore pairs) */}
      <div className="bg-white p-4 rounded-xl">
        <MDemandFormFields control={control} valueUnit={valueUnit} layout="panel" />
      </div>

      <div className="flex justify-end mt-2 gap-2">
        {selectedRow && (
          <AButton
            variant="outline"
            className="min-w-[100px]"
            onClick={() => {
              clearSelection();
              reset(defaultEmptyValues);
            }}
          >
            {t("button.cancel")}
          </AButton>
        )}
        <AButton
          className="bg-primary hover:bg-primary/80 text-white min-w-[100px]"
          onClick={handleSubmit(onSubmit)}
        >
          {selectedRow
            ? t("button.update", { ns: "common" })
            : t("groupConnect.add", { ns: "point-group" })}
        </AButton>
      </div>
    </div>
  );
};
