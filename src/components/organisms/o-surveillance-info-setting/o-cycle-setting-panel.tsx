import { zodResolver } from "@hookform/resolvers/zod";
import { nanoid } from "nanoid";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { cycleFormSchema, type CycleFormData } from "./o-surveillance-info-setting-schema";

import type { CycleRow } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { AFieldError } from "@/components/atoms/a-field";
import { ASelect } from "@/components/atoms/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";

/** Mock cycle patterns — will be replaced by API master data */
const MOCK_CYCLE_PATTERNS = [
  { label: "パターンA (夏季)", value: "pattern-a" },
  { label: "パターンB (冬季)", value: "pattern-b" },
  { label: "パターンC (ファン)", value: "pattern-c" },
  { label: "パターンD (ポンプ)", value: "pattern-d" },
];

export const OCycleSettingPanel = () => {
  const { t } = useTranslation("surveillance-info-setting");
  const addRow = useSurveillanceInfoSettingStore((s) => s.addRow);

  const schema = cycleFormSchema(t);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CycleFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      startHour: "08",
      startMinute: "00",
      endHour: "10",
      endMinute: "00",
      cyclePatternId: "",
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

  const onAdd = (data: CycleFormData) => {
    const selectedPattern = MOCK_CYCLE_PATTERNS.find((p) => p.value === data.cyclePatternId);
    const row: CycleRow = {
      id: nanoid(),
      startHour: data.startHour,
      startMinute: data.startMinute,
      endHour: data.endHour,
      endMinute: data.endMinute,
      cyclePatternId: data.cyclePatternId,
      cyclePatternName: selectedPattern?.label ?? data.cyclePatternId,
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
            <AFieldError errors={[errors.startHour, errors.startMinute]} />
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
            <AFieldError errors={[errors.endHour, errors.endMinute]} />
          </div>
        </div>
      </div>

      {/* Cycle Pattern */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{t("panel.cycle.cyclePattern")}</Subtitle1>
        <Controller
          name="cyclePatternId"
          control={control}
          render={({ field }) => (
            <ASelect
              {...field}
              label={t("panel.cycle.selectPattern")}
              options={MOCK_CYCLE_PATTERNS}
            />
          )}
        />
        <AFieldError errors={[errors.cyclePatternId]} />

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
