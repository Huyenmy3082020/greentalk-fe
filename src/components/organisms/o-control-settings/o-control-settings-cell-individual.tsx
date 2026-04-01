import { Controller, useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useControlSettingsContext } from "./o-control-settings-provider";
import { CONTROL_SETTING_STATUS } from "./o-control-settings.constant";

import type { ControlSettingsFormValues } from "./o-control-settings-schema";
import type { Row } from "@tanstack/react-table";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Body2 } from "@/components/atoms/a-typography";
import { cn } from "@/lib/utils";
import { ControlSettingsModeValue, PointType, type PointControlSettings } from "@/types";

export const OControlSettingCellInvidual = ({ row }: { row: Row<PointControlSettings> }) => {
  const { t } = useTranslation("control-settings");
  const { isExecuting } = useControlSettingsContext();
  const form = useFormContext<ControlSettingsFormValues>();

  const [mode] = useWatch({
    control: form.control,
    name: ["mode"],
  });

  const { pointTypeName, pointId, aoEnumItems, canControl, settingValueId } = row.original;

  // ── canControl = false ──────────────────────────────────────
  if (!canControl) {
    const statusKey = CONTROL_SETTING_STATUS[settingValueId] ?? "unavailable";
    return <Body2 className="text-foreground">{t(`table.status.${statusKey}`)}</Body2>;
  }

  const isIndividual = mode === ControlSettingsModeValue.INDIVIDUAL;
  const isDisabled = !isIndividual || isExecuting;

  if (pointTypeName === PointType.AO) {
    if (!isIndividual) {
      return <AInput className={cn("bg-white w-[268px]")} disabled />;
    }

    return (
      <Controller
        control={form.control}
        name={`settingValues.${pointId}` as any}
        render={({ field, fieldState }) => (
          <AField className="w-[268px]">
            <AInput
              {...field}
              className={cn("bg-white text-right")}
              disabled={isDisabled}
              aria-invalid={fieldState.invalid}
            />
            {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
          </AField>
        )}
      />
    );
  }

  // ── Ao(Enum) ────────────────────────────────────────────────
  if (pointTypeName === PointType.AO_ENUM) {
    const enumOptions = (aoEnumItems ?? []).map((item) => ({
      value: item.selectValue,
      label: item.selectName,
    }));

    return (
      <Controller
        control={form.control}
        name={`settingValues.${pointId}` as any}
        render={({ field }) => (
          <AField className="w-[268px]">
            <ASelect
              id={`setting-${pointId}`}
              name={field.name}
              options={enumOptions}
              value={field.value as string}
              onChange={field.onChange}
              disabled={isDisabled}
              autoFillValue
            />
          </AField>
        )}
      />
    );
  }

  // ── Do ───────────────────────────────────────────────────────
  const doOptions = [
    { label: t("table.status.on"), value: "ON" },
    { label: t("table.status.off"), value: "OFF" },
  ];

  return (
    <Controller
      control={form.control}
      name={`settingValues.${pointId}` as any}
      render={({ field }) => (
        <AField className="w-[268px]">
          <ASelect
            id={`setting-${pointId}`}
            name={field.name}
            options={doOptions}
            value={field.value as string}
            onChange={field.onChange}
            disabled={isDisabled}
            autoFillValue
          />
        </AField>
      )}
    />
  );
};
