import React from "react";
import { useTranslation } from "react-i18next";

import { getControlSettingsColumn } from "./o-control-settings-column";

import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ASelect } from "@/components/atoms/a-select";
import { ATable } from "@/components/atoms/a-table";
import { Body2, Subtitle1, Subtitle2 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks/use-table";
import {
  ControlSettingsModeValue,
  type ControlSettingsRow,
  type ControlSettingsMode,
} from "@/types";

interface OControlSettingsTableProps {
  data: ControlSettingsRow[];
}

/** Batch setting value options */
const BATCH_VALUE_OPTIONS = [
  { label: "ON", value: "ON" },
  { label: "OFF", value: "OFF" },
];

/** Mock data for control settings table */
const MOCK_DATA: ControlSettingsRow[] = [
  {
    pointType: "Do",
    pointId: "1",
    pointName: "テスト用Do1",
    currentValue: "ON",
    settingValue: "ON",
    controlResult: "",
    remarks: "",
  },
  {
    pointType: "Do",
    pointId: "2",
    pointName: "テスト用Do2",
    currentValue: "ON",
    settingValue: "OFF",
    controlResult: "失敗",
    remarks: "制御機器との通信に失敗しました。",
  },
  {
    pointType: "Do",
    pointId: "2",
    pointName: "テスト用Do2",
    currentValue: "ON",
    settingValue: "OFF",
    controlResult: "失敗",
    remarks: "制御機器との通信に失敗しました。",
  },
  {
    pointType: "Do",
    pointId: "2",
    pointName: "テスト用Do2",
    currentValue: "ON",
    settingValue: "OFF",
    controlResult: "失敗",
    remarks: "制御機器との通信に失敗しました。",
  },
  {
    pointType: "Do",
    pointId: "2",
    pointName: "テスト用Do2",
    currentValue: "ON",
    settingValue: "OFF",
    controlResult: "失敗",
    remarks: "制御機器との通信に失敗しました。",
  },
  {
    pointType: "Do",
    pointId: "2",
    pointName: "テスト用Do2",
    currentValue: "ON",
    settingValue: "OFF",
    controlResult: "失敗",
    remarks: "制御機器との通信に失敗しました。",
  },
  {
    pointType: "Do",
    pointId: "2",
    pointName: "テスト用Do2",
    currentValue: "ON",
    settingValue: "OFF",
    controlResult: "失敗",
    remarks: "制御機器との通信に失敗しました。",
  },
];

/**
 * Description: Section 2 — Settings registration table with mode toggle.
 * Contains ARadioGroup toggle (batch/individual), batch select row,
 * overall result bar, data table, and execute button.
 * @param {OControlSettingsTableProps} props - Table data.
 * @returns {JSX.Element} - The rendered settings table section.
 */
export const OControlSettingsTable = ({ data }: OControlSettingsTableProps) => {
  const { t } = useTranslation("control-settings");
  const [mode, setMode] = React.useState<ControlSettingsMode>(ControlSettingsModeValue.INDIVIDUAL);
  const [batchValue, setBatchValue] = React.useState("");
  const [overallResult, setOverallResult] = React.useState(" 全部失敗(0/1) ");

  /** Local state to track individual setting values */
  const [settingValues, setSettingValues] = React.useState<Record<number, string>>({});

  const tableData = data.length > 0 ? data : MOCK_DATA;

  /** Radio group items for mode toggle */
  const modeItems = React.useMemo(
    () => [
      {
        id: "batch-mode",
        value: ControlSettingsModeValue.BATCH,
        label: t("section2.batchMode"),
      },
      {
        id: "individual-mode",
        value: ControlSettingsModeValue.INDIVIDUAL,
        label: t("section2.individualMode"),
      },
    ],
    [t],
  );

  /**
   * Description: Handle individual cell value change.
   * @param {number} rowIndex - The row index.
   * @param {string} value - The new value.
   */
  const handleSettingValueChange = (rowIndex: number, value: string) => {
    setSettingValues((prev) => ({ ...prev, [rowIndex]: value }));
  };

  const columns = React.useMemo<ColumnDef<ControlSettingsRow>[]>(
    () =>
      getControlSettingsColumn({
        t,
        mode,
        onSettingValueChange: handleSettingValueChange,
      }),

    [t, mode],
  );

  const { table } = useTable<ControlSettingsRow>({
    data: tableData,
    columns,
    pageCount: 1,
    getRowId: (row) => row.pointId,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 40,
      maxSize: 800,
    },
  });

  /**
   * Description: Execute control with current settings.
   * Logs the payload to console for debugging.
   */
  const handleExecuteControl = () => {
    const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original);

    const payload = selectedRows.map((row, index) => ({
      pointId: row.pointId,
      pointName: row.pointName,
      currentValue: row.currentValue,
      settingValue:
        mode === ControlSettingsModeValue.BATCH
          ? batchValue
          : (settingValues[index] ?? row.settingValue),
      mode,
    }));

    console.warn("===== 制御実行 =====");
    console.warn("Mode:", mode);
    console.warn("Payload:", JSON.stringify(payload, null, 2));
    console.table(payload);

    setOverallResult(` 全部失敗(0/${selectedRows.length}) `);
  };

  const isBatchMode = mode === ControlSettingsModeValue.BATCH;

  return (
    <div className="rounded-2xl bg-white p-6">
      {/* Header: title + mode toggle */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <Subtitle1 className="text-foreground">{t("section2.title")}</Subtitle1>

        <div className="flex items-center gap-4">
          <ARadioGroup
            value={mode}
            onValueChange={(val) => setMode(val as ControlSettingsMode)}
            variant="horizontal"
            items={modeItems}
            size="md"
          />
        </div>
      </div>

      {/* Execute button - aligned right */}
      <div className="mb-4 flex justify-end">
        <AButton size="lg" onClick={handleExecuteControl}>
          {t("section2.executeControl")}
        </AButton>
      </div>

      {/* Batch input row + overall result — always visible */}
      <div className="mb-4 flex items-end gap-4">
        <div className="flex items-end gap-4 flex-1">
          {/* Batch value select */}
          <div className="min-w-[200px]">
            <ASelect
              id="batch-setting-value"
              name="batchValue"
              label={t("section2.batchSettingValue")}
              placeholder="ON"
              options={BATCH_VALUE_OPTIONS}
              value={batchValue}
              onChange={setBatchValue}
              disabled={!isBatchMode}
            />
          </div>

          {/* Empty bordered box (per Figma design) */}
          <div className="h-10 w-[120px] rounded-lg border border-slate-300" />
        </div>

        <div className="flex-1 lg:flex items-center justify-center hidden">
          <div className="w-px h-10 bg-border" />
        </div>

        {/* Overall result */}
        <div className="w-[55%] h-10">
          <div className="flex items-center justify-center gap-2 rounded-lg px-4 py-2 flex-1 bg-slate-100">
            <Body2 className="text-muted-foreground">{t("section2.overallResult")}</Body2>
            <Subtitle2 className="text-foreground">{overallResult}</Subtitle2>
          </div>
        </div>
      </div>

      {/* Data table — no extra min-height, fits content naturally */}
      <ATable
        table={table}
        withPagination={false}
        classNames={{
          container:
            "min-h-0! 3xl:min-h-0! overflow-visible p-0 shadow-none bg-transparent [&_[data-slot=table-container]]:[scrollbar-width:none] [&_[data-slot=table-container]]:[-ms-overflow-style:none] [&_[data-slot=table-container]]:[&::-webkit-scrollbar]:hidden",
        }}
      />
    </div>
  );
};
