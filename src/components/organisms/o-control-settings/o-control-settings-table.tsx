import React from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { getControlSettingsColumn } from "./o-control-settings-column";
import { useControlSettingsContext } from "./o-control-settings-provider";
import { DO_OPTIONS } from "./o-control-settings.constant";

import type { ControlSettingsFormValues } from "./o-control-settings-schema";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ALoading } from "@/components/atoms/a-loading";
import { ASelect } from "@/components/atoms/a-select";
import { ATable } from "@/components/atoms/a-table";
import { Body2, Subtitle1, Subtitle2 } from "@/components/atoms/a-typography";
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";
import { useTable } from "@/hooks/use-table";
import { cn } from "@/lib/utils";
import { ControlSettingsModeValue, PointType, type PointControlSettings } from "@/types";

export const OControlSettingsTable = () => {
  const { t } = useTranslation("control-settings");
  const { isSearching, dataTable, isExecuting, overallResult, handleExecuteControl } =
    useControlSettingsContext();
  const form = useFormContext<ControlSettingsFormValues>();

  const [mode, pointTypeName, unitName] = useWatch({
    control: form.control,
    name: ["mode", "pointTypeName", "unitName"],
  });

  const columns = React.useMemo<ColumnDef<PointControlSettings>[]>(
    () => getControlSettingsColumn({ t, isExecuting }),
    [t, isExecuting],
  );

  const { table } = useTable<PointControlSettings>({
    data: dataTable,
    columns,
    pageCount: 1,
    getRowId: (row) => row.pointId,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: { minSize: 40, maxSize: 800 },
    autoResetPageIndex: false,
  });

  const isIndividualMode = mode === ControlSettingsModeValue.INDIVIDUAL;
  const showAoBatchInput = pointTypeName === PointType.AO;
  const showDoBatchInput = pointTypeName === PointType.DO;

  return (
    <Card className="border-none py-4 gap-4 flex-1 min-h-0">
      <CardHeader className="px-4 items-end gap-y-0">
        <div className="flex flex-col gap-2">
          <Subtitle1 className="text-foreground">{t("toolbar.title")}</Subtitle1>
        </div>
        <CardAction className="self-end">
          <AButton
            type="button"
            disabled={isExecuting}
            loading={isExecuting}
            onClick={handleExecuteControl}
          >
            {t("toolbar.executeControl")}
          </AButton>
        </CardAction>
      </CardHeader>

      <CardContent className="px-4">
        <ATable
          table={table}
          withPagination={false}
          isLoading={isSearching || isExecuting}
          classNames={{
            container: cn("border-none shadow-none p-0"),
            wrapper: "**:data-[slot=table-container]:max-h-[500px]",
          }}
          noDataText={t("table.noDataText")}
        >
          <div className="flex items-start gap-4 mb-4">
            {showAoBatchInput && (
              <Controller
                name="batchAoValue"
                render={({ field, fieldState }) => (
                  <AField
                    data-invalid={fieldState.invalid}
                    className="max-w-[200px] xl:max-w-[320px]"
                  >
                    <AInput
                      {...field}
                      id={field.name}
                      name={field.name}
                      label={t("toolbar.batchSettingValue")}
                      disabled={isExecuting || isIndividualMode}
                      aria-invalid={fieldState.invalid}
                      classNames={{
                        wrapper: "max-w-full",
                      }}
                    />
                    {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                  </AField>
                )}
              />
            )}

            {showDoBatchInput && (
              <Controller
                name="batchDoValue"
                render={({ field }) => (
                  <AField className="max-w-[200px] xl:max-w-[320px]">
                    <ASelect
                      id={field.name}
                      name={field.name}
                      label={t("toolbar.batchSettingValue")}
                      options={DO_OPTIONS}
                      value={field.value as string}
                      onChange={field.onChange}
                      disabled={isExecuting || isIndividualMode}
                      autoFillValue
                      classNames={{
                        wrapper: "max-w-full",
                      }}
                    />
                  </AField>
                )}
              />
            )}

            {!showAoBatchInput && !showDoBatchInput && (
              <AInput
                classNames={{
                  wrapper: "max-w-[200px] xl:max-w-[320px]",
                }}
                label={t("toolbar.batchSettingValue")}
                disabled
              />
            )}

            <div className="h-11 w-[120px] rounded-lg border border-gray-300 flex items-center justify-center mt-2.5">
              {unitName && (
                <Body2 className="text-foreground whitespace-nowrap">[{unitName}]</Body2>
              )}
            </div>

            <div className="flex-1 h-11 flex items-center justify-center gap-2 rounded-lg px-4 py-2 mt-2.5 bg-slate-100">
              <Body2 className="text-foreground font-medium">{t("toolbar.overallResult")}</Body2>
              {isExecuting ? (
                <ALoading />
              ) : (
                <Subtitle2 className={cn("text-foreground font-medium")}>
                  {overallResult?.text
                    ? t(overallResult?.text, {
                        count: overallResult?.successCount ?? 0,
                        total: overallResult?.total ?? 0,
                      })
                    : ""}
                </Subtitle2>
              )}
            </div>
          </div>
        </ATable>
      </CardContent>
    </Card>
  );
};
