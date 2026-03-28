import { type Control, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { DemandFormData } from "@/components/organisms/o-surveillance-info-setting/o-surveillance-info-setting-schema";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { Body2 } from "@/components/atoms/a-typography";

type FormLayout = "panel" | "modal";

interface MDemandFormFieldsProps {
  control: Control<DemandFormData>;
  valueUnit?: string;
  layout?: FormLayout;
}

/** Trigger/Restore field name pairs */
const DEMAND_PAIRS = [
  { trigger: "noteLightTrigger", restore: "noteLightRestore" },
  { trigger: "noteHeavyTrigger", restore: "noteHeavyRestore" },
  { trigger: "alertLightTrigger", restore: "alertLightRestore" },
  { trigger: "alertHeavyTrigger", restore: "alertHeavyRestore" },
] as const;

/**
 * Description: Shared form fields for Demand surveillance (target + 4 trigger/restore pairs).
 * Reused in both the Add panel and the Edit modal.
 * - Modal layout: flat 2-col grid rows (trigger | restore) matching Figma
 * - Panel layout: vertical single-column
 * @param {MDemandFormFieldsProps} props - Form control, value unit, and layout mode
 * @returns {JSX.Element} Demand form fields
 */
export const MDemandFormFields = ({
  control,
  valueUnit = "",
  layout = "panel",
}: MDemandFormFieldsProps) => {
  const { t } = useTranslation("surveillance-info-setting");

  const isModal = layout === "modal";
  const idPrefix = isModal ? "modal-demand-" : "";

  return (
    <div className="flex flex-col gap-y-4">
      {/* Target Value */}
      <Controller
        name="targetValue"
        control={control}
        render={({ field, fieldState }) => (
          <AField data-invalid={fieldState.invalid}>
            <div className="flex items-end gap-x-2">
              <AInput
                id={`${idPrefix}targetValue`}
                name="targetValue"
                label={t("panel.demand.targetValue")}
                value={field.value}
                onChange={field.onChange}
                aria-invalid={fieldState.invalid}
                classNames={{ wrapper: "flex-1" }}
              />
              {valueUnit && <Body2 className="text-slate-600 pb-2.5 shrink-0">{valueUnit}</Body2>}
            </div>
            {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
          </AField>
        )}
      />

      {/* Trigger/Restore pairs — flat rows, 2 columns in modal */}
      <div className={isModal ? "grid grid-cols-2 gap-4" : "flex flex-col gap-y-4"}>
        {DEMAND_PAIRS.map((pair) => (
          <DemandPairRow
            key={pair.trigger}
            triggerName={pair.trigger}
            restoreName={pair.restore}
            control={control}
            valueUnit={valueUnit}
            idPrefix={idPrefix}
            isModal={isModal}
          />
        ))}
      </div>
    </div>
  );
};

/**
 * Description: Single trigger/restore input pair.
 * In modal: each field is placed in its own grid cell (flat layout).
 * In panel: both fields are in a single horizontal row.
 */
const DemandPairRow = ({
  triggerName,
  restoreName,
  control,
  valueUnit,
  idPrefix,
  isModal,
}: {
  triggerName: keyof DemandFormData;
  restoreName: keyof DemandFormData;
  control: Control<DemandFormData>;
  valueUnit: string;
  idPrefix: string;
  isModal: boolean;
}) => {
  const { t } = useTranslation("surveillance-info-setting");

  if (isModal) {
    /* Modal: each input occupies its own grid cell — results in flat 2-col rows */
    return (
      <div className="flex flex-start">
        <Controller
          name={triggerName}
          control={control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <div className="flex items-start gap-x-2">
                <AInput
                  id={`${idPrefix}${triggerName}`}
                  label={t(`panel.demand.${triggerName}`)}
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                  className="h-16 pt-3"
                  classNames={{ wrapper: "flex-1" }}
                />
                {valueUnit && <Body2 className="text-slate-600 pb-2.5 shrink-0">{valueUnit}</Body2>}
              </div>
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />
        <Controller
          name={restoreName}
          control={control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <div className="flex items-start gap-x-2">
                <AInput
                  id={`${idPrefix}${restoreName}`}
                  label={t(`panel.demand.${restoreName}`)}
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                  className="h-16 pt-3"
                  classNames={{ wrapper: "flex-1" }}
                />
                {valueUnit && <Body2 className="text-slate-600 pb-2.5 shrink-0">{valueUnit}</Body2>}
              </div>
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />
      </div>
    );
  }

  /* Panel: side-by-side in a row */
  return (
    <div className="flex items-start gap-x-2">
      <div className="flex items-center gap-x-2 flex-1">
        <Controller
          name={triggerName}
          control={control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid} className="flex-1">
              <AInput
                id={triggerName}
                name={triggerName}
                label={t(`panel.demand.${triggerName}`)}
                value={field.value}
                onChange={field.onChange}
                aria-invalid={fieldState.invalid}
                className="h-14 pt-3"
                classNames={{
                  label: "bg-white",
                }}
              />
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />
        {valueUnit && <Body2 className="text-slate-600 pb-2.5 shrink-0">{valueUnit}</Body2>}
      </div>
      <div className="flex items-center gap-x-2 flex-1">
        <Controller
          name={restoreName}
          control={control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid} className="flex-1">
              <AInput
                id={restoreName}
                name={restoreName}
                label={t(`panel.demand.${restoreName}`)}
                value={field.value}
                onChange={field.onChange}
                aria-invalid={fieldState.invalid}
                className="h-14 pt-3"
                classNames={{
                  label: "bg-white",
                }}
              />
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />
        {valueUnit && <Body2 className="text-slate-600 pb-2.5 shrink-0">{valueUnit}</Body2>}
      </div>
    </div>
  );
};
