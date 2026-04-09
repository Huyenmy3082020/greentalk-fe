import { zodResolver } from "@hookform/resolvers/zod";
import { nanoid } from "nanoid";
import { useEffect, useRef } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { isTimeOverlapping, normalizeEndTime, stripLeadingZeros } from "./o-cycle-setting-utils";
import { analogFormSchema, type AnalogFormData } from "./o-surveillance-info-setting-schema";

import type { AnalogRow } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { MAnalogFormFields } from "@/components/organisms/o-surveillance-info-setting/m-surveillance-form-fields";
import { EMPTY_DATA } from "@/lib/constants";
import { notification } from "@/lib/notification";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";

interface AnalogInitialMessages {
  upperLimitMessage: string;
  lowerLimitMessage: string;
}

interface OAnalogSettingPanelProps {
  selectedRow?: AnalogRow | null;
  initialMessages?: AnalogInitialMessages;
  externalErrors?: Record<string, string>;
  valueUnit?: string;
}

export const OAnalogSettingPanel = ({
  selectedRow,
  initialMessages,
  externalErrors,
  valueUnit,
}: OAnalogSettingPanelProps) => {
  const { t, i18n } = useTranslation("surveillance-info-setting");
  const addRow = useSurveillanceInfoSettingStore((s) => s.addRow);
  const updateRow = useSurveillanceInfoSettingStore((s) => s.updateRow);
  const clearSelection = useSurveillanceInfoSettingStore((s) => s.clearSelection);
  const setAnalogMessages = useSurveillanceInfoSettingStore((s) => s.setAnalogMessages);

  const defaultEmptyValues: AnalogFormData = {
    startHour: "00",
    startMinute: "00",
    endHour: "00",
    endMinute: "00",
    upperLimitTrigger: "",
    upperLimitRestore: "",
    lowerLimitTrigger: "",
    lowerLimitRestore: "",
    upperLimitMessage: initialMessages?.upperLimitMessage ?? "",
    lowerLimitMessage: initialMessages?.lowerLimitMessage ?? "",
  };

  const { control, reset, trigger, formState, getValues, setError } = useForm<AnalogFormData>({
    mode: "onChange",
    resolver: (...args) => zodResolver(analogFormSchema(t))(...args),
    defaultValues: defaultEmptyValues,
  });

  useEffect(() => {
    if (externalErrors && Object.keys(externalErrors).length > 0) {
      Object.entries(externalErrors).forEach(([field, msg]) => {
        setError(field as keyof AnalogFormData, { type: "server", message: msg });
      });
    }
  }, [externalErrors, setError]);

  const prevLangRef = useRef(i18n.language);
  /** Re-validate only fields that already have errors when user switches language */
  useEffect(() => {
    if (prevLangRef.current === i18n.language) return;
    prevLangRef.current = i18n.language;
    const errorFields = Object.keys(formState.errors) as (keyof AnalogFormData)[];
    if (errorFields.length > 0) {
      void trigger(errorFields);
    }
  }, [i18n.language, trigger, formState.errors]);

  const upperLimitMessage = useWatch({ control, name: "upperLimitMessage" });
  const lowerLimitMessage = useWatch({ control, name: "lowerLimitMessage" });

  useEffect(() => {
    setAnalogMessages({
      alertUpper: upperLimitMessage ?? "",
      alertLower: lowerLimitMessage ?? "",
    });
  }, [upperLimitMessage, lowerLimitMessage, setAnalogMessages]);

  useEffect(() => {
    const currentValues = getValues();
    if (selectedRow) {
      reset({
        startHour: selectedRow.startHour,
        startMinute: selectedRow.startMinute,
        endHour: selectedRow.endHour,
        endMinute: selectedRow.endMinute,
        upperLimitTrigger: selectedRow.upperLimitTrigger || "",
        upperLimitRestore: selectedRow.upperLimitRestore || "",
        lowerLimitTrigger: selectedRow.lowerLimitTrigger || "",
        lowerLimitRestore: selectedRow.lowerLimitRestore || "",
        upperLimitMessage: selectedRow.upperLimitMessage || currentValues.upperLimitMessage || "",
        lowerLimitMessage: selectedRow.lowerLimitMessage || currentValues.lowerLimitMessage || "",
      });
    } else {
      reset({
        ...defaultEmptyValues,
        upperLimitMessage: currentValues.upperLimitMessage,
        lowerLimitMessage: currentValues.lowerLimitMessage,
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

    const normalized = normalizeEndTime(
      data.startHour,
      data.startMinute,
      data.endHour,
      data.endMinute,
    );
    const finalData = { ...data, ...normalized };

    if (selectedRow) {
      updateRow(selectedRow.id, {
        ...finalData,
        upperLimitMessage: finalData.upperLimitMessage ?? "",
        lowerLimitMessage: finalData.lowerLimitMessage ?? "",
      });
      clearSelection();
    } else {
      const row: AnalogRow = {
        id: nanoid(),
        periodId: "",
        disabled: "",
        ...finalData,
        upperLimitMessage: finalData.upperLimitMessage ?? "",
        lowerLimitMessage: finalData.lowerLimitMessage ?? "",
        upperLimitRestore: stripLeadingZeros(finalData.upperLimitRestore),
        lowerLimitRestore: stripLeadingZeros(finalData.lowerLimitRestore),
        upperLimitTrigger: stripLeadingZeros(finalData.upperLimitTrigger),
        lowerLimitTrigger: stripLeadingZeros(finalData.lowerLimitTrigger),
      };
      addRow(row);
      // reset(defaultEmptyValues);
    }
  };

  const handlePreSubmit = async () => {
    const valid = await trigger(
      [
        "startHour",
        "startMinute",
        "endHour",
        "endMinute",
        "upperLimitTrigger",
        "upperLimitRestore",
        "lowerLimitTrigger",
        "lowerLimitRestore",
      ],
      { shouldFocus: true },
    );

    if (!valid) return;

    const rawValues = getValues();
    const values = Object.fromEntries(
      Object.entries(rawValues).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]),
    ) as typeof rawValues;

    const normalized = normalizeEndTime(
      values.startHour,
      values.startMinute,
      values.endHour,
      values.endMinute,
    );
    if (isTimeOverlapping({ ...values, ...normalized }, activeRows, selectedRow?.id ?? null)) {
      notification.warning(t("validation.timeOverlap"));
      return;
    }
    onSubmit(values);
  };

  return (
    <div className="flex-1 flex flex-col gap-y-6 pr-2 pb-2">
      {/* Messages */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{t("panel.analog.messageTitle")}</Subtitle1>
        <div className="flex flex-col gap-y-4 bg-white p-4 rounded-xl">
          <Controller
            name="upperLimitMessage"
            control={control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <AInput
                  id="upperLimitMessage"
                  name="upperLimitMessage"
                  classNames={{
                    label: "bg-white",
                  }}
                  label={t("panel.analog.upperLimitMessage")}
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />

          <Controller
            name="lowerLimitMessage"
            control={control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <AInput
                  id="lowerLimitMessage"
                  name="lowerLimitMessage"
                  classNames={{
                    label: "bg-white",
                  }}
                  label={t("panel.analog.lowerLimitMessage")}
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
        </div>
      </div>

      {/* Time */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{t("panel.titleTime")}</Subtitle1>
        <div className="flex flex-col gap-y-4 bg-white p-4">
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

      {/* Limits */}
      <div className="bg-white p-4 rounded-xl">
        <MAnalogFormFields
          control={control}
          layout="panel"
          title={t("panel.analog.title2")}
          valueUnit={valueUnit}
        />

        <div className="flex justify-end mt-2 gap-2 pt-4">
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
            onClick={handlePreSubmit}
          >
            {selectedRow ? t("button.update") : t("button.add")}
          </AButton>
        </div>
      </div>
    </div>
  );
};
