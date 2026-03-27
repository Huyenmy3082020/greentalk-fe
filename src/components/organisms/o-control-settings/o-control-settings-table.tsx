import React from "react";
import { useTranslation } from "react-i18next";

import { getControlSettingsColumn } from "./o-control-settings-column";
import { useControlSettingsContext } from "./o-control-settings-provider";
import { DO_OPTIONS } from "./o-control-settings.constant";

import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { AInput } from "@/components/atoms/a-input";
import { ALoading } from "@/components/atoms/a-loading";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ASelect } from "@/components/atoms/a-select";
import { ATable } from "@/components/atoms/a-table";
import { Body2, Subtitle1, Subtitle2 } from "@/components/atoms/a-typography";
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";
import { useTable } from "@/hooks/use-table";
import {
  ControlSettingsModeValue,
  PointType,
  type ControlSettingsMode,
  type PointControlSettings,
} from "@/types";

export const OControlSettingsTable = () => {
  const { t } = useTranslation("control-settings");
  const {
    mode,
    appliedSearch,
    handleModeChange,
    dataTable,
    isExecuting,
    settingValues,
    handleSettingValueChange,
    batchAoValue,
    setBatchAoValue,
    batchDoValue,
    setBatchDoValue,
    overallResult,
    overallResultStatus,
    handleExecuteControl,
  } = useControlSettingsContext();

  // ── Mode radio items ───────────────────────────────────────

  const modeItems = React.useMemo(
    () => [
      { id: "batch-mode", value: ControlSettingsModeValue.BATCH, label: t("toolbar.batchMode") },
      {
        id: "individual-mode",
        value: ControlSettingsModeValue.INDIVIDUAL,
        label: t("toolbar.individualMode"),
      },
    ],
    [t],
  );

  // ── Column definitions ─────────────────────────────────────

  const columns = React.useMemo<ColumnDef<PointControlSettings>[]>(
    () =>
      getControlSettingsColumn({
        t,
        mode,
        settingValues,

        isExecuting,
        onSettingValueChange: handleSettingValueChange,
      }),
    [t, mode, settingValues, isExecuting, handleSettingValueChange],
  );

  // ── Table instance ─────────────────────────────────────────

  const { table } = useTable<PointControlSettings>({
    data: dataTable,
    columns,
    pageCount: 1,
    getRowId: (row) => row.pointId,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: { minSize: 40, maxSize: 800 },
    enableRowSelection: (row) => row.original?.canControl,
    autoResetPageIndex: false,
  });

  // ── Execute handler ────────────────────────────────────────

  const handleExecute = () => {
    const checkedRows = table
      .getSelectedRowModel()
      .rows.map((row) => row.original)
      .filter((row) => row.canControl);
    handleExecuteControl(checkedRows);
  };

  // ── Derived state ──────────────────────────────────────────

  const isIndividualMode = mode === ControlSettingsModeValue.INDIVIDUAL;
  const showAoBatchInput = appliedSearch.pointTypeName === PointType.AO;
  const showDoBatchInput = appliedSearch.pointTypeName === PointType.DO;

  const overallResultCls =
    overallResultStatus === "success"
      ? "text-success"
      : overallResultStatus === "failure" || overallResultStatus === "partial"
        ? "text-destructive"
        : "text-foreground";

  // ── Render ─────────────────────────────────────────────────

  return (
    <Card className="border-none py-4 gap-4">
      {/* Header: title + mode toggle + execute button */}
      <CardHeader className="px-4 items-end gap-y-0">
        <div className="flex flex-col gap-2">
          <Subtitle1 className="text-foreground">{t("toolbar.title")}</Subtitle1>
          <ARadioGroup
            value={mode}
            onValueChange={(val) => handleModeChange(val as ControlSettingsMode)}
            variant="horizontal"
            items={modeItems}
            disabled={isExecuting}
          />
        </div>
        <CardAction className="self-end">
          <AButton onClick={handleExecute} disabled={isExecuting} loading={isExecuting}>
            {t("toolbar.executeControl")}
          </AButton>
        </CardAction>
      </CardHeader>

      <CardContent className="px-4">
        {/* Batch input row + overall result */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          {/* Left: batch input area */}
          <div className="flex items-end gap-4 flex-1">
            {/* Ao batch text input + unit label */}
            <div className="min-w-[200px] flex-1">
              {showAoBatchInput && (
                <AInput
                  id="batch-ao-value"
                  name="batchAoValue"
                  label={t("toolbar.batchSettingValue")}
                  value={batchAoValue}
                  onChange={(e) => setBatchAoValue(e.target.value)}
                  disabled={isExecuting || isIndividualMode}
                />
              )}

              {/* Do batch select */}
              {showDoBatchInput && (
                <ASelect
                  id="batch-do-value"
                  name="batchDoValue"
                  label={t("toolbar.batchSettingValue")}
                  options={DO_OPTIONS}
                  value={batchDoValue}
                  onChange={setBatchDoValue}
                  disabled={isExecuting || isIndividualMode}
                  autoFillValue
                />
              )}

              {!showAoBatchInput && !showDoBatchInput && (
                <AInput
                  label={t("toolbar.batchSettingValue")}
                  disabled={isExecuting || isIndividualMode}
                />
              )}
            </div>

            {/* Placeholder when no batch input */}

            <div className="h-11 w-[120px] rounded-lg border border-gray-300 flex items-center justify-center">
              {appliedSearch.unitName && (
                <Body2 className="text-foreground whitespace-nowrap">
                  [{appliedSearch.unitName}]
                </Body2>
              )}
            </div>
          </div>

          {/* Right: overall result */}
          <div className="h-11 self-end flex items-center justify-center gap-2 rounded-lg px-4 py-2 flex-1 bg-slate-100">
            <Body2 className="text-secondary-foreground">{t("toolbar.overallResult")}</Body2>
            {isExecuting ? (
              <ALoading />
            ) : (
              <Subtitle2 className={overallResultCls}>{overallResult}</Subtitle2>
            )}
          </div>
        </div>

        {/* Data table */}
        <ATable
          table={table}
          withPagination={false}
          classNames={{
            container:
              "min-h-0! 3xl:min-h-0! overflow-visible p-0 shadow-none bg-transparent [&_[data-slot=table-container]]:[scrollbar-width:none] [&_[data-slot=table-container]]:[-ms-overflow-style:none] [&_[data-slot=table-container]]:[&::-webkit-scrollbar]:hidden",
          }}
        />
      </CardContent>
    </Card>
  );
};
