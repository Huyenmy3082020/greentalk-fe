import { zodResolver } from "@hookform/resolvers/zod";
import { type ColumnDef, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import React from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  buildCyclePatternOptions,
  getCycleStepsByPatternId,
  isTimeOverlapping,
  normalizeEndTime,
} from "../o-cycle-setting-utils";
import { cycleFormSchema, type CycleFormData } from "../o-surveillance-info-setting-schema";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { CyclePatternControl, CycleRow, CycleStep, WordingSelectOption } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { ADialog } from "@/components/atoms/a-dialog";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { ASelect } from "@/components/atoms/a-select";
import { ATable } from "@/components/atoms/a-table";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { MCycleFormFields } from "@/components/organisms/o-surveillance-info-setting/m-surveillance-form-fields";
import { Checkbox } from "@/components/ui/checkbox";
import { EMPTY_DATA } from "@/lib/constants";
import { notification } from "@/lib/notification";
import { cn } from "@/lib/utils";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultValues?: Partial<CycleFormData> & { id?: string };
  onSave: (data: CycleFormData) => void;
  /** Whether control fields should render as Select (Do/AoEnum) or Input (Ao) */
  isSelectControl?: boolean;
  /** Dynamic action options for Select controls */
  actionOptions?: ASelectOption<Record<string, unknown>>[];
  /** Value unit for Ao numeric input */
  valueUnit?: string;
  /** Cycle pattern list from API wordingSelectCyclePatternList */
  cyclePatternList?: WordingSelectOption[];
  pointType?: string;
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

export const OCycleEditModal = ({
  open,
  onOpenChange,
  defaultValues,
  onSave,
  isSelectControl = true,
  actionOptions = [],
  valueUnit = "",
  cyclePatternList = [],
  pointType,
}: Props) => {
  const { t, i18n } = useTranslation(["surveillance-info-setting", "common"]);

  /** Staging state: cycle steps from the selected pattern */
  const [steps, setSteps] = React.useState<CycleStep[]>([]);

  const baseDefaultValues: CycleFormData = React.useMemo(
    () => ({
      startHour: "00",
      startMinute: "00",
      endMinute: "00",
      cyclePatternId: "",
      inTimeAction: "",
      endTimeAction: "",
      continuousLimitTime: "10",
      ...defaultValues,
      endHour: (defaultValues?.endHour === "24" ? "00" : defaultValues?.endHour || "00") as string,
    }),
    [defaultValues],
  );

  const { control, handleSubmit, getValues, reset, trigger, formState } = useForm<CycleFormData>({
    resolver: (...args) => zodResolver(cycleFormSchema(t, pointType))(...args),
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
      const errorFields = Object.keys(formState.errors) as (keyof CycleFormData)[];
      if (errorFields.length > 0) {
        void trigger(errorFields);
      }
    }
  }, [i18n.language, open, trigger, formState.errors]);

  /** Build ASelect options from API cycle pattern list */
  const patternSelectOptions = React.useMemo(
    () => buildCyclePatternOptions(cyclePatternList),
    [cyclePatternList],
  );

  const isEmptyAction = (val?: string) => !val || val === EMPTY_DATA || val === "-";

  /**
   * When pattern changes, parse selectValue CSV into sub-table rows.
   * If the selected pattern matches the default pattern from an existing row,
   * restore the customized control values from defaultValues.
   */
  const selectedPatternId = useWatch({ control, name: "cyclePatternId" });
  React.useEffect(() => {
    if (selectedPatternId) {
      let parsed = getCycleStepsByPatternId(cyclePatternList, selectedPatternId);

      const existingControls = (defaultValues as Partial<CycleRow>)?.cyclePatternControlList;

      if (
        String(defaultValues?.cyclePatternId) === String(selectedPatternId) &&
        existingControls &&
        existingControls.length > 0
      ) {
        parsed = parsed.map((step) => {
          const custom = existingControls.find((c) => String(c.orderId) === String(step.order));
          if (custom) {
            return {
              ...step,
              inTimeAction: custom.controlFor || EMPTY_DATA,
              endTimeAction: custom.controlEnd || EMPTY_DATA,
              continuousLimitTime: custom.limitTime || EMPTY_DATA,
            };
          }
          return step;
        });
      }

      setSteps(parsed);
    } else {
      setSteps([]);
    }
  }, [selectedPatternId, cyclePatternList, defaultValues]);

  /** Sub-table column definitions */
  const subTableColumns = React.useMemo<ColumnDef<CycleStep>[]>(
    () => [
      {
        id: "select",
        header: ({ table: subTable }) => (
          <Checkbox
            checked={
              subTable.getIsAllPageRowsSelected() ||
              (subTable.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => subTable.toggleAllPageRowsSelected(!!value)}
            className="border-slate-400 data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            className="border-slate-400 data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600"
          />
        ),
        size: 40,
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "time",
        header: () => (
          <Body2 className="font-bold text-slate-700">{t("panel.cycle.monitoringTime")}</Body2>
        ),
        cell: ({ getValue }) => (
          <Body2 className="text-slate-800">
            {getValue<string>() + " "} {t("panel.schedule.minute")}
          </Body2>
        ),
      },
      {
        accessorKey: "inTimeAction",
        header: () => (
          <Body2 className="font-bold text-slate-700">{t("panel.schedule.inTimeAction")}</Body2>
        ),
        cell: ({ getValue }) => (
          <Body2 className="text-slate-800">{getValue<string>() || "-"}</Body2>
        ),
      },
      {
        accessorKey: "endTimeAction",
        header: () => (
          <Body2 className="font-bold text-slate-700">{t("panel.schedule.endTimeAction")}</Body2>
        ),
        cell: ({ getValue }) => (
          <Body2 className="text-slate-800">{getValue<string>() || "-"}</Body2>
        ),
      },
      {
        accessorKey: "continuousLimitTime",
        header: () => (
          <Body2 className="font-bold text-slate-700">
            {t("panel.schedule.continuousLimitTime")}
          </Body2>
        ),
        cell: ({ getValue }) => {
          const val = getValue<string>();
          return (
            <Body2 className="text-slate-800">
              {!isEmptyAction(val) ? `${val} ${t("panel.schedule.minute")}` : EMPTY_DATA}
            </Body2>
          );
        },
      },
    ],
    [t],
  );

  const subTable = useReactTable<CycleStep>({
    data: steps,
    columns: subTableColumns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    enableRowSelection: true,
  });

  /**
   * Description: Apply control values from form inputs to all selected sub-table rows.
   * This updates columns 3, 4, 5 (inTimeAction, endTimeAction, continuousLimitTime).
   */
  const onSet = () => {
    const selectedIds = subTable.getSelectedRowModel().rows.map((r) => r.original.id);
    if (selectedIds.length === 0) {
      notification.warning(t("validation.cycle.noStepSelected"));
      return;
    }

    const inAction = getValues("inTimeAction");
    const endAction = getValues("endTimeAction");
    const limitTime = getValues("continuousLimitTime");

    if (isEmptyAction(inAction) && isEmptyAction(endAction)) {
      notification.warning(t("validation.cycle.noActionSelected"));
      return;
    }

    setSteps((prev) =>
      prev.map((step) =>
        selectedIds.includes(step.id)
          ? {
              ...step,
              inTimeAction: inAction,
              endTimeAction: endAction,
              continuousLimitTime: limitTime,
            }
          : step,
      ),
    );
    subTable.resetRowSelection();
  };

  const activeRows = useSurveillanceInfoSettingStore((s) =>
    s.activeTab === "work" ? s.workRows : s.unworkRows,
  );

  const onSubmit = (data: CycleFormData) => {
    const cyclePatternControlList: CyclePatternControl[] = steps.map((step) => ({
      orderId: String(step.order),
      cyclePatternTime: step.time,
      controlFor: step.inTimeAction === EMPTY_DATA ? "" : step.inTimeAction,
      controlEnd: step.endTimeAction === EMPTY_DATA ? "" : step.endTimeAction,
      limitTime: step.continuousLimitTime === EMPTY_DATA ? "" : step.continuousLimitTime,
      limitTimeString: "",
    }));

    onSave({
      ...data,
      endHour: (data?.endHour === "00" ? "24" : data?.endHour || "24") as string,
      cyclePatternControlList,
    } as unknown as CycleFormData);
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
      // title={t("title.cycleEdit")}
      cancelText={t("button.cancel", { ns: "common" })}
      confirmText={t("button.decide", { ns: "common" })}
      onConfirm={handlePreSubmit}
      className={cn("md:max-w-[692px] max-w-2xl")}
    >
      <form onSubmit={handlePreSubmit} className="flex flex-col gap-6 overflow-hidden">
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

        {/* Cycle Pattern Select */}
        <div className="flex flex-col gap-y-2">
          <Subtitle1 className="font-bold text-slate-800">
            {t("panel.cycle.cyclePattern")}
          </Subtitle1>
          <Controller
            name="cyclePatternId"
            control={control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  id="modal-cycle-cyclePatternId"
                  label={t("panel.cycle.cyclePattern")}
                  options={patternSelectOptions}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder={t("panel.cycle.selectPattern")}
                  classNames={{ wrapper: "w-full" }}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
        </div>

        {/* Control Cycle — Sub-table */}
        <div className="flex flex-col gap-y-4">
          <Subtitle1 className="font-bold text-slate-800">
            {t("panel.schedule.controlCycle")}
          </Subtitle1>

          <ATable
            table={subTable}
            withPagination={false}
            classNames={{
              container:
                "p-0 rounded-lg shadow-none border border-slate-200 max-h-[200px] overflow-y-auto",
            }}
            noDataText={t("panel.cycle.selectPattern")}
          />

          {/* Control fields below the sub-table */}
          <MCycleFormFields
            control={control}
            actionOptions={actionOptions}
            isSelectControl={isSelectControl}
            valueUnit={valueUnit}
            idPrefix="modal-cycle-"
          />

          {/* 設定 button */}
          <div className="flex justify-end">
            <AButton
              className="bg-green-600 hover:bg-green-700 text-white min-w-[80px]"
              onClick={onSet}
              type="button"
            >
              {t("button.setting")}
            </AButton>
          </div>
        </div>
      </form>
    </ADialog>
  );
};
