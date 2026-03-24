import { zodResolver } from "@hookform/resolvers/zod";
import { type ColumnDef, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { nanoid } from "nanoid";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { buildCyclePatternOptions, getCycleStepsByPatternId } from "./o-cycle-setting-utils";
import { cycleFormSchema, type CycleFormData } from "./o-surveillance-info-setting-schema";

import { AButton } from "@/components/atoms/a-button";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { ASelect } from "@/components/atoms/a-select";
import { ATable } from "@/components/atoms/a-table";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { MCycleFormFields } from "@/components/molecules/m-surveillance-form-fields";
import { Checkbox } from "@/components/ui/checkbox";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";
import { type CycleRow, type CycleStep, type WordingSelectOption, PointType } from "@/types";

/** Default "no action" option for DO / AoEnum selects */
const NO_ACTION_VALUE = "-";

/** Digital Output control options */
const DO_ACTION_OPTIONS = [
  { label: "-", value: NO_ACTION_VALUE },
  { label: "ON", value: "ON" },
  { label: "OFF", value: "OFF" },
];

interface OCycleSettingPanelProps {
  /** Device point type: "Do" | "Ao" | "Ao(Enum)" */
  pointType?: string;
  /** Unit label for Ao numeric values (e.g. "V", "kWh"), from backend */
  valueUnit?: string;
  /** Dynamic enum options for AoEnum type, fetched from API */
  enumOptions?: { label: string; value: string }[];
  /** Cycle pattern list from API wordingSelectCyclePatternList */
  cyclePatternList?: WordingSelectOption[];
}

export const OCycleSettingPanel = ({
  pointType = PointType.DO,
  valueUnit = "",
  enumOptions = [],
  cyclePatternList = [],
}: OCycleSettingPanelProps) => {
  const { t } = useTranslation("surveillance-info-setting");
  const addRow = useSurveillanceInfoSettingStore((s) => s.addRow);

  /** Staging state: cycle steps loaded from the selected pattern */
  const [steps, setSteps] = React.useState<CycleStep[]>([]);

  const schema = React.useMemo(() => cycleFormSchema(t), [t]);
  const { control, handleSubmit, reset, getValues, watch } = useForm<CycleFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      startHour: "08",
      startMinute: "00",
      endHour: "10",
      endMinute: "00",
      cyclePatternId: "",
      inTimeAction: "",
      endTimeAction: "",
      continuousLimitTime: "10",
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

  /** Determine if control fields should render as Select dropdowns */
  const isSelectControl = pointType === PointType.DO || pointType === PointType.AO_ENUM;

  /** Build action options based on pointType */
  const actionOptions = React.useMemo(() => {
    if (pointType === PointType.DO) return DO_ACTION_OPTIONS;
    if (pointType === PointType.AO_ENUM) {
      return [{ label: "-", value: NO_ACTION_VALUE }, ...enumOptions];
    }
    return [];
  }, [pointType, enumOptions]);

  /** Build ASelect options from API cycle pattern list */
  const patternSelectOptions = React.useMemo(
    () => buildCyclePatternOptions(cyclePatternList),
    [cyclePatternList],
  );

  /**
   * Step 1: when user selects a cycle pattern,
   * parse its selectValue into CycleSteps for the staging sub-table.
   */
  const selectedPatternId = watch("cyclePatternId");
  React.useEffect(() => {
    if (selectedPatternId) {
      const parsed = getCycleStepsByPatternId(cyclePatternList, selectedPatternId);
      setSteps(parsed);
    } else {
      setSteps([]);
    }
  }, [selectedPatternId, cyclePatternList]);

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
        cell: ({ getValue }) => <Body2 className="text-slate-800">{getValue<string>()}</Body2>,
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
          return <Body2 className="text-slate-800">{val && val !== "-" ? `${val}分` : "-"}</Body2>;
        },
      },
    ],
    [t],
  );

  /** TanStack sub-table instance (local state, no URL sync) */
  const subTable = useReactTable<CycleStep>({
    data: steps,
    columns: subTableColumns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    enableRowSelection: true,
  });

  /**
   * Step 2: "設定" button — apply control values
   * from the form inputs to all checked rows in the sub-table.
   */
  const onSet = () => {
    const selectedIds = subTable.getSelectedRowModel().rows.map((r) => r.original.id);
    if (selectedIds.length === 0) return;

    const inAction = getValues("inTimeAction");
    const endAction = getValues("endTimeAction");
    const limitTime = getValues("continuousLimitTime");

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

  /**
   * Step 3: "追加" button — finalize: gom time range + all steps
   * into a CycleRow and push to the main table.
   */
  const onAdd = (data: CycleFormData) => {
    const selectedPattern = cyclePatternList.find((p) => p.id.toString() === data.cyclePatternId);
    const row: CycleRow = {
      id: nanoid(),
      startHour: data.startHour,
      startMinute: data.startMinute,
      endHour: data.endHour,
      endMinute: data.endMinute,
      cyclePatternId: data.cyclePatternId,
      cyclePatternName: selectedPattern?.selectName ?? data.cyclePatternId,
      inTimeAction: data.inTimeAction,
      endTimeAction: data.endTimeAction,
      continuousLimitTime: data.continuousLimitTime,
    };
    addRow(row);
    reset();
    setSteps([]);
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

      {/* Cycle Pattern */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">{t("panel.cycle.cyclePattern")}</Subtitle1>
        <Controller
          name="cyclePatternId"
          control={control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <ASelect
                {...field}
                label={t("panel.cycle.selectPattern")}
                options={patternSelectOptions}
                placeholder={t("panel.cycle.selectPattern")}
              />
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />
      </div>

      {/* Control Cycle — Sub-table (Staging Area) */}
      <div className="flex flex-col gap-y-4">
        <Subtitle1 className="font-bold text-slate-800">
          {t("panel.schedule.controlCycle")}
        </Subtitle1>

        {/* Sub-table rendered via ATable */}
        <ATable
          table={subTable}
          withPagination={false}
          classNames={{
            container: "p-0 rounded-lg shadow-none border border-slate-200",
          }}
          noDataText={t("panel.cycle.selectPattern")}
        />

        {/* Control fields below the sub-table */}
        <MCycleFormFields
          control={control}
          actionOptions={actionOptions}
          isSelectControl={isSelectControl}
          valueUnit={valueUnit}
        />

        {/* Action buttons: 設定 (Set) + 追加 (Add) */}
        <div className="flex justify-end gap-x-3 mt-2">
          <AButton
            variant="outline"
            className="border-green-600 text-green-600 hover:bg-green-50 min-w-[100px]"
            onClick={onSet}
            type="button"
          >
            {t("button.setting")}
          </AButton>
          <AButton
            className="bg-green-600 hover:bg-green-700 text-white min-w-[100px]"
            onClick={handleSubmit(onAdd)}
            type="button"
          >
            {t("button.add")}
          </AButton>
        </div>
      </div>
    </div>
  );
};
