import { zodResolver } from "@hookform/resolvers/zod";
import { nanoid } from "nanoid";
import React, { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  DO_ACTION_OPTIONS,
  buildSchedulePatternOptions,
  isTimeOverlapping,
  normalizeEndTime,
  stripLeadingZeros,
} from "./o-cycle-setting-utils";
import { scheduleFormSchema, type ScheduleFormData } from "./o-surveillance-info-setting-schema";

import { AButton } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { MScheduleFormFields } from "@/components/organisms/o-surveillance-info-setting/m-surveillance-form-fields";
import { EMPTY_DATA } from "@/lib/constants";
import { notification } from "@/lib/notification";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";
import { PointType, type ScheduleRow, type WordingSelectOption } from "@/types";

interface OScheduleSettingPanelProps {
  pointType?: string;
  valueUnit?: string;
  enumOptions?: { label: string; value: string }[];
  selectedRow?: ScheduleRow | null;
  cyclePatternList?: WordingSelectOption[];
}

export const OScheduleSettingPanel = ({
  pointType: _pointType,
  valueUnit: _valueUnit,
  selectedRow,
  cyclePatternList = [],
}: OScheduleSettingPanelProps = {}) => {
  const { t, i18n } = useTranslation(["surveillance-info-setting", "control-settings-popup"]);
  const addRow = useSurveillanceInfoSettingStore((s) => s.addRow);
  const updateRow = useSurveillanceInfoSettingStore((s) => s.updateRow);
  const clearSelection = useSurveillanceInfoSettingStore((s) => s.clearSelection);

  const isSelectControl = _pointType === PointType.DO || _pointType === PointType.AO_ENUM;
  const actionDefault = isSelectControl ? EMPTY_DATA : "";

  const defaultEmptyValues: ScheduleFormData = {
    startHour: "00",
    startMinute: "00",
    endHour: "00",
    endMinute: "00",
    inTimeAction: actionDefault,
    endTimeAction: actionDefault,
    continuousLimitTime: "",
  };

  const { control, handleSubmit, reset, trigger, formState, getValues } = useForm<ScheduleFormData>(
    {
      mode: "onChange",
      resolver: (...args) => zodResolver(scheduleFormSchema(t, _pointType))(...args),
      defaultValues: defaultEmptyValues,
    },
  );

  const prevLangRef = React.useRef(i18n.language);
  useEffect(() => {
    if (prevLangRef.current === i18n.language) return;
    prevLangRef.current = i18n.language;
    const errorFields = Object.keys(formState.errors) as (keyof ScheduleFormData)[];
    if (errorFields.length > 0) {
      void trigger(errorFields);
    }
  }, [i18n.language, trigger, formState.errors]);

  useEffect(() => {
    if (selectedRow) {
      reset({
        startHour: selectedRow.startHour,
        startMinute: selectedRow.startMinute,
        endHour: selectedRow.endHour,
        endMinute: selectedRow.endMinute,
        inTimeAction: selectedRow.inTimeAction || actionDefault,
        endTimeAction: selectedRow.endTimeAction || actionDefault,
        continuousLimitTime: selectedRow.continuousLimitTime,
      });
    } else {
      reset(defaultEmptyValues);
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

    if (selectedRow) {
      updateRow(selectedRow.id, {
        ...finalData,
      });
      clearSelection();
    } else {
      const row: ScheduleRow = {
        id: nanoid(),
        periodId: "",
        disabled: "",
        // analogValue: "",
        // analogValueEnd: "",
        ...finalData,
      };

      if (_pointType === PointType.AO) {
        row.inTimeAction = stripLeadingZeros(finalData.inTimeAction);
        row.endTimeAction = stripLeadingZeros(finalData.endTimeAction);
        row.continuousLimitTime = finalData.continuousLimitTime;
      }

      addRow(row);
      // reset(defaultEmptyValues);
    }
  };

  const handlePreSubmit = () => {
    const values = getValues();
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
    void handleSubmit(onSubmit)();
  };

  const patternSelectOptions = React.useMemo(
    () => buildSchedulePatternOptions(cyclePatternList),
    [cyclePatternList],
  );

  const actionOptions = React.useMemo(() => {
    if (_pointType === PointType.DO) return DO_ACTION_OPTIONS;
    if (_pointType === PointType.AO_ENUM) {
      return [{ label: EMPTY_DATA, value: EMPTY_DATA }, ...patternSelectOptions];
    }
    return [];
  }, [_pointType, patternSelectOptions]);

  return (
    <div className="flex-1 flex flex-col gap-y-6 pr-2 pb-2">
      {/* Time */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{t("panel.applyTime")}</Subtitle1>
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

      {/* Control Configuration */}
      <div className="bg-white p-4 rounded-xl">
        <MScheduleFormFields
          control={control}
          actionOptions={actionOptions}
          pointType={_pointType}
          valueUnit={_valueUnit}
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
