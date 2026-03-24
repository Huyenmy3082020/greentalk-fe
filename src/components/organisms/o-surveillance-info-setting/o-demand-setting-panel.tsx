import { zodResolver } from "@hookform/resolvers/zod";
import { nanoid } from "nanoid";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { demandFormSchema, type DemandFormData } from "./o-surveillance-info-setting-schema";

import type { DemandRow } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { ASelect } from "@/components/atoms/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { MDemandFormFields } from "@/components/molecules/m-surveillance-form-fields";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";

interface ODemandSettingPanelProps {
  /** Unit label for numeric values (e.g. "kWh"), from backend wordingValueUnit */
  valueUnit?: string;
  /** Options for message select dropdowns */
  messageOptions?: { label: string; value: string }[];
}

export const ODemandSettingPanel = ({
  valueUnit = "",
  messageOptions = [],
}: ODemandSettingPanelProps) => {
  const { t } = useTranslation("surveillance-info-setting");
  const addRow = useSurveillanceInfoSettingStore((s) => s.addRow);

  const schema = React.useMemo(() => demandFormSchema(t), [t]);
  const { control, handleSubmit, reset } = useForm<DemandFormData>({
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
      {/* Section 1 — Messages (4 Select) */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{t("panel.demand.messageTitle")}</Subtitle1>
        <div className="flex flex-col gap-y-4">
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
                  classNames={{ wrapper: "w-full" }}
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
                  classNames={{ wrapper: "w-full" }}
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
                  classNames={{ wrapper: "w-full" }}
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
                  classNames={{ wrapper: "w-full" }}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
        </div>
      </div>

      {/* Section 2 — Time */}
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

      {/* Section 3 — Values (target + trigger/restore pairs) */}
      <MDemandFormFields control={control} valueUnit={valueUnit} layout="panel" />

      <div className="flex justify-end mt-2">
        <AButton
          className="bg-green-600 hover:bg-green-700 text-white min-w-[100px]"
          onClick={handleSubmit(onAdd)}
        >
          {t("button.add")}
        </AButton>
      </div>
    </div>
  );
};
