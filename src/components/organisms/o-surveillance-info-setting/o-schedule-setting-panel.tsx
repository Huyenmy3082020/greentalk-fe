import { zodResolver } from "@hookform/resolvers/zod";
import { nanoid } from "nanoid";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { scheduleFormSchema, type ScheduleFormData } from "./o-surveillance-info-setting-schema";

import type { ScheduleRow } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { MScheduleFormFields } from "@/components/molecules/m-surveillance-form-fields";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";

/** Mock control actions — will be replaced by API master data */
const MOCK_ACTIONS = [
  { label: "全点停止", value: "stop-all" },
  { label: "全点復帰", value: "restore-all" },
];

interface OScheduleSettingPanelProps {
  /** Device point type: "Do" | "Ao" | "Ao(Enum)" */
  pointType?: string;
  /** Unit label for Ao numeric values (e.g. "V", "kWh"), from backend */
  valueUnit?: string;
}

export const OScheduleSettingPanel = ({
  pointType: _pointType,
  valueUnit: _valueUnit,
}: OScheduleSettingPanelProps = {}) => {
  const { t } = useTranslation("surveillance-info-setting");
  const addRow = useSurveillanceInfoSettingStore((s) => s.addRow);

  const schema = scheduleFormSchema(t);
  const { control, handleSubmit, reset } = useForm<ScheduleFormData>({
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
      <MScheduleFormFields control={control} actionOptions={MOCK_ACTIONS} />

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
