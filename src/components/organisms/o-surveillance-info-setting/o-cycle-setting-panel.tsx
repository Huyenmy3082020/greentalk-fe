import { zodResolver } from "@hookform/resolvers/zod";
import { type ColumnDef, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { nanoid } from "nanoid";
import React from "react";
import { Controller, useForm, type FieldErrors } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import {
  buildCyclePatternOptions,
  getCycleStepsByPatternId,
  DO_ACTION_OPTIONS,
  isTimeOverlapping,
  normalizeEndTime,
  buildSchedulePatternOptions,
} from "./o-cycle-setting-utils";
import { cycleFormSchema, type CycleFormData } from "./o-surveillance-info-setting-schema";

import { AButton } from "@/components/atoms/a-button";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { ASelect } from "@/components/atoms/a-select";
import { ATable, ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { MCycleFormFields } from "@/components/organisms/o-surveillance-info-setting/m-surveillance-form-fields";
import { Checkbox } from "@/components/ui/checkbox";
import { EMPTY_DATA } from "@/lib/constants";
import { notification } from "@/lib/notification";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";
import { type CycleRow, type CycleStep, type WordingSelectOption, PointType } from "@/types";

interface OCycleSettingPanelProps {
  pointType?: string;
  valueUnit?: string;
  enumOptions?: WordingSelectOption[];
  cyclePatternList?: WordingSelectOption[];
  selectedRow?: CycleRow | null;
}

export const OCycleSettingPanel = ({
  pointType = PointType.DO,
  valueUnit = "",
  enumOptions = [],
  cyclePatternList = [],
  selectedRow,
}: OCycleSettingPanelProps) => {
  const { t, i18n } = useTranslation("surveillance-info-setting");
  const addRow = useSurveillanceInfoSettingStore((s) => s.addRow);
  const updateRow = useSurveillanceInfoSettingStore((s) => s.updateRow);
  const clearSelection = useSurveillanceInfoSettingStore((s) => s.clearSelection);
  const activeTab = useSurveillanceInfoSettingStore((s) => s.activeTab);
  const workRows = useSurveillanceInfoSettingStore((s) => s.workRows);
  const unworkRows = useSurveillanceInfoSettingStore((s) => s.unworkRows);

  const [steps, setSteps] = React.useState<CycleStep[]>([]);
  const [rowSelection, setRowSelection] = React.useState<Record<string, boolean>>({});

  const isSelectControl = pointType === PointType.DO || pointType === PointType.AO_ENUM;
  const actionDefault = isSelectControl ? EMPTY_DATA : "";

  const defaultEmptyValues: CycleFormData = {
    startHour: "00",
    startMinute: "00",
    endHour: "00",
    endMinute: "00",
    cyclePatternId: "",
    inTimeAction: actionDefault,
    endTimeAction: actionDefault,
    continuousLimitTime: "",
  };

  const { control, handleSubmit, reset, trigger, getValues, watch, setValue, formState } =
    useForm<CycleFormData>({
      mode: "onChange",
      resolver: (...args) => zodResolver(cycleFormSchema(t, pointType))(...args),
      defaultValues: defaultEmptyValues,
    });

  const prevLangRef = React.useRef(i18n.language);
  React.useEffect(() => {
    if (prevLangRef.current === i18n.language) return;
    prevLangRef.current = i18n.language;
    const errorFields = Object.keys(formState.errors) as (keyof CycleFormData)[];
    if (errorFields.length > 0) {
      void trigger(errorFields);
    }
  }, [i18n.language, trigger, formState.errors]);

  React.useEffect(() => {
    if (selectedRow) {
      reset({
        startHour: selectedRow.startHour,
        startMinute: selectedRow.startMinute,
        endHour: selectedRow.endHour,
        endMinute: selectedRow.endMinute,
        cyclePatternId: selectedRow.cyclePatternId,
        inTimeAction: selectedRow.inTimeAction || actionDefault,
        endTimeAction: selectedRow.endTimeAction || actionDefault,
        continuousLimitTime: selectedRow.continuousLimitTime || "10",
      });

      if (selectedRow.cyclePatternControlList && selectedRow.cyclePatternControlList.length > 0) {
        setSteps(
          selectedRow.cyclePatternControlList.map((c, i) => ({
            id: String(i + 1),
            order: i + 1,
            time: c.cyclePatternTime,
            inTimeAction: c.controlFor,
            endTimeAction: c.controlEnd,
            continuousLimitTime:
              c.limitTime === "0" || c.limitTime === "" ? EMPTY_DATA : c.limitTime,
          })),
        );
      } else {
        setSteps([]);
      }
    } else {
      reset(defaultEmptyValues);
      setSteps([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRow, reset]);

  const isEmptyAction = (val?: string) => !val || val === EMPTY_DATA || val === "-";

  const hourOptions = Array.from({ length: 24 }).map((_, i) => {
    const val = i.toString().padStart(2, "0");
    return { label: val, value: val };
  });

  const minuteOptions = Array.from({ length: 61 }).map((_, i) => {
    const val = i.toString().padStart(2, "0");
    return { label: val, value: val };
  });

  const patternOptionsAoEnum = React.useMemo(
    () => buildSchedulePatternOptions(enumOptions),
    [enumOptions],
  );

  const actionOptions = React.useMemo(() => {
    if (pointType === PointType.DO) return DO_ACTION_OPTIONS;
    if (pointType === PointType.AO_ENUM) {
      return [{ label: EMPTY_DATA, value: EMPTY_DATA }, ...patternOptionsAoEnum];
    }
    return [];
  }, [pointType, patternOptionsAoEnum]);

  const patternSelectOptions = React.useMemo(
    () => buildCyclePatternOptions(cyclePatternList),
    [cyclePatternList],
  );

  React.useEffect(() => {
    if (!selectedRow && patternSelectOptions.length > 0) {
      const currentVal = getValues("cyclePatternId");
      if (!currentVal || !patternSelectOptions.some((o) => o.value === currentVal)) {
        setValue("cyclePatternId", patternSelectOptions[0].value, { shouldValidate: true });
      }
    }
  }, [patternSelectOptions, selectedRow, getValues, setValue]);

  const selectedPatternId = watch("cyclePatternId");
  React.useEffect(() => {
    if (selectedRow && selectedPatternId === selectedRow.cyclePatternId) return;

    if (selectedPatternId) {
      const parsed = getCycleStepsByPatternId(cyclePatternList, selectedPatternId);
      setSteps(parsed);
    } else {
      setSteps([]);
    }
    setRowSelection({});
  }, [selectedPatternId, cyclePatternList, selectedRow]);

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
            className="border-slate-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            className="border-slate-300 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
          />
        ),
        size: 40,
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "time",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("panel.cycle.monitoringTime")} />
        ),
        cell: ({ getValue }) => (
          <Body2 className="text-foreground">
            {getValue<string>() + " "}
            {t("panel.schedule.minute")}
          </Body2>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "inTimeAction",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("table.cycle.inTimeAction")} />
        ),
        cell: ({ getValue }) => (
          <Body2 className="text-foreground">
            {!isEmptyAction(getValue<string>()) ? getValue<string>() : EMPTY_DATA}
          </Body2>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "endTimeAction",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("table.cycle.endTimeAction")} />
        ),
        cell: ({ getValue }) => (
          <Body2 className="text-foreground">
            {!isEmptyAction(getValue<string>()) ? getValue<string>() : EMPTY_DATA}
          </Body2>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "continuousLimitTime",
        header: ({ column }) => (
          <ATableColumnHeader column={column} label={t("panel.schedule.continuousLimitTime")} />
        ),
        cell: ({ getValue }) => {
          const val = getValue<string>();
          return (
            <Body2 className="text-foreground">
              {!isEmptyAction(val) ? `${val} ${t("panel.schedule.minute")}` : EMPTY_DATA}
            </Body2>
          );
        },
        enableSorting: false,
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
    state: { rowSelection },
    onRowSelectionChange: setRowSelection,
  });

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
  };

  const onError = (errors: FieldErrors<CycleFormData>) => {
    if (errors.cyclePatternId) {
      toast.warning(errors.cyclePatternId.message as string);
    }
  };

  const onSubmit = (data: CycleFormData) => {
    if (steps.length === 0) {
      toast.warning(t("validation.cycle.noStepSelected"));
      return;
    }

    const invalidSteps = steps.filter(
      (s) => isEmptyAction(s.inTimeAction) && isEmptyAction(s.endTimeAction),
    );

    if (invalidSteps.length > 0) {
      const details = invalidSteps.map((s) =>
        t("validation.cycle.atLeastOneActionSubtableDetail", { order: s.order, time: s.time }),
      );

      toast.warning(t("validation.cycle.atLeastOneActionSubtable"), {
        description: <div className="whitespace-pre-wrap">{details.join("\n")}</div>,
      });
      return;
    }

    const selectedPattern = cyclePatternList.find((p) => p.id.toString() === data.cyclePatternId);
    const normalized = normalizeEndTime(
      data.startHour,
      data.startMinute,
      data.endHour,
      data.endMinute,
    );
    const finalData = { ...data, ...normalized };

    const mappedControlList = steps.map((s) => ({
      orderId: String(s.order),
      cyclePatternTime: s.time,
      controlFor: s.inTimeAction,
      controlEnd: s.endTimeAction,
      limitTime:
        s.continuousLimitTime === EMPTY_DATA || s.continuousLimitTime === ""
          ? EMPTY_DATA
          : s.continuousLimitTime,
      limitTimeString:
        s.continuousLimitTime === EMPTY_DATA || s.continuousLimitTime === ""
          ? EMPTY_DATA
          : `${s.continuousLimitTime}`,
    }));
    // ${t("panel.schedule.minute")}
    if (selectedRow) {
      updateRow(selectedRow.id, {
        ...finalData,
        cyclePatternName: selectedPattern?.selectName ?? finalData.cyclePatternId,
        cyclePatternControlList: mappedControlList,
      });
      clearSelection();
    } else {
      const row: CycleRow = {
        id: nanoid(),
        periodId: "",
        disabled: "",
        ...finalData,
        cyclePatternId: finalData.cyclePatternId,
        cyclePatternName: selectedPattern?.selectName ?? finalData.cyclePatternId,
        inTimeAction: finalData.inTimeAction,
        endTimeAction: finalData.endTimeAction,
        continuousLimitTime: finalData.continuousLimitTime,
        cyclePatternControlList: mappedControlList,
      };
      addRow(row);
      // reset(defaultEmptyValues);
      // setSteps([]);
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
    const activeRows = activeTab === "work" ? workRows : unworkRows;
    if (isTimeOverlapping({ ...values, ...normalized }, activeRows, selectedRow?.id ?? null)) {
      notification.warning(t("validation.timeOverlap"));
      return;
    }
    void handleSubmit(onSubmit, onError)();
  };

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
                    placeholder={EMPTY_DATA}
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
                    placeholder={EMPTY_DATA}
                  />
                )}
              />
            </div>
          </div>
          <div className="flex flex-col gap-y-2">
            <Body2 className="font-bold text-slate-800">{t("time.end")}</Body2>
            <div className="flex items-center gap-x-4 rounded-xl">
              <Controller
                name="endHour"
                control={control}
                render={({ field }) => (
                  <ASelect
                    {...field}
                    label={t("time.hour")}
                    options={hourOptions}
                    classNames={{ wrapper: "flex-1", label: "bg-white" }}
                    placeholder={EMPTY_DATA}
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
                    placeholder={EMPTY_DATA}
                  />
                )}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Cycle Pattern */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{t("panel.cycle.cyclePattern")}</Subtitle1>
        <div className="bg-white p-4 rounded-xl">
          <Controller
            name="cyclePatternId"
            control={control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  {...field}
                  label={t("panel.cycle.cyclePattern")}
                  options={patternSelectOptions}
                  placeholder={t("panel.cycle.cyclePattern")}
                  classNames={{ label: "bg-white" }}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
        </div>
      </div>

      {/* Control Cycle — Sub-table (Staging Area) */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">
          {t("panel.schedule.controlCycle")}
        </Subtitle1>

        <div className="bg-white p-4 rounded-xl">
          <ATable
            table={subTable}
            withPagination={false}
            classNames={{
              container:
                "p-0 rounded-lg shadow-none border border-slate-200 max-h-[200px] overflow-y-auto",
            }}
            noDataText={t("panel.cycle.selectPattern")}
          />
        </div>

        <div className="bg-white p-4 rounded-xl">
          <MCycleFormFields
            control={control}
            actionOptions={actionOptions}
            isSelectControl={isSelectControl}
            valueUnit={valueUnit}
            idPrefix="modal-cycle-"
          />

          <div className="flex justify-end gap-x-3 pt-4 mt-2">
            {selectedRow && (
              <AButton
                variant="outline"
                className="min-w-[100px]"
                onClick={() => {
                  clearSelection();
                  reset(defaultEmptyValues);
                  setSteps([]);
                }}
                type="button"
              >
                {t("button.cancel")}
              </AButton>
            )}
            <AButton
              variant="outline"
              className="border-primary text-primary hover:bg-primary/5 min-w-[100px]"
              onClick={onSet}
              type="button"
            >
              {t("button.setting")}
            </AButton>
            <AButton
              className="bg-primary hover:bg-primary/80 text-white min-w-[100px]"
              onClick={handlePreSubmit}
              type="button"
            >
              {selectedRow ? t("button.update") : t("button.add")}
            </AButton>
          </div>
        </div>
      </div>
    </div>
  );
};
