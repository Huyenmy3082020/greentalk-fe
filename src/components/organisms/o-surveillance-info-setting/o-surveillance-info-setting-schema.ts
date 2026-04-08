import z from "zod";

import type { TFunction } from "i18next";

import { EMPTY_DATA, NUMERIC_PATTERN, PROHIBITED_CHARS_REGEX } from "@/lib/constants";
import { PointType } from "@/types";

const numericString = (t: TFunction) =>
  z
    .string()
    .refine(
      (val) => val.trim() === "" || val.trim() === EMPTY_DATA || NUMERIC_PATTERN.test(val.trim()),
      {
        message: t("validation.numericFormat"),
      },
    );

/** Demand-specific: only positive, max 6 integer + 4 decimal */
const demandNumericString = (t: TFunction) =>
  z
    .string()
    .refine(
      (val) => val.trim() === "" || val.trim() === EMPTY_DATA || NUMERIC_PATTERN.test(val.trim()),
      {
        message: t("validation.demand.numericFormat"),
      },
    );

export const messageField = (t: TFunction, fieldName: string) =>
  z
    .string()
    .max(30, { message: t("validation.message.maxLength", { max: 30 }) })
    .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
      message: t("validation.message.prohibitChar", { field: fieldName }),
    })
    .optional()
    .or(z.literal(""));

// ─── Time fields shared by all schemas ─────────────────────────

const baseTimeFields = {
  startHour: z.string().min(1),
  startMinute: z.string().min(1),
  endHour: z.string().min(1),
  endMinute: z.string().min(1),
};

// ─── DEMAND Schema ─────────────────────────────────────────────

/**
 * Hierarchy (low → high): noteLight → noteHeavy → alertLight → alertHeavy → target
 * Ordered pairs for cross-level validation
 */
const DEMAND_LEVEL_ORDER = [
  { trigger: "noteLightTrigger", restore: "noteLightRestore", labelKey: "noteLight" },
  { trigger: "noteHeavyTrigger", restore: "noteHeavyRestore", labelKey: "noteHeavy" },
  { trigger: "alertLightTrigger", restore: "alertLightRestore", labelKey: "alertLight" },
  { trigger: "alertHeavyTrigger", restore: "alertHeavyRestore", labelKey: "alertHeavy" },
] as const;

export const demandFormSchema = (t: TFunction) =>
  z.object({
    ...baseTimeFields,
    targetValue: z
      .string()
      .min(1, { message: t("validation.demand.targetRequired") })
      .refine(
        (val) => val.trim() === "" || val.trim() === EMPTY_DATA || NUMERIC_PATTERN.test(val),
        {
          message: t("validation.demand.numericFormat"),
        },
      ),
    noteLightTrigger: demandNumericString(t),
    noteLightRestore: demandNumericString(t),
    noteHeavyTrigger: demandNumericString(t),
    noteHeavyRestore: demandNumericString(t),
    alertLightTrigger: demandNumericString(t),
    alertLightRestore: demandNumericString(t),
    alertHeavyTrigger: demandNumericString(t),
    alertHeavyRestore: demandNumericString(t),
    noteLightMessage: messageField(t, t("panel.demand.noteLight")),
    noteHeavyMessage: messageField(t, t("panel.demand.noteHeavy")),
    alertLightMessage: messageField(t, t("panel.demand.alertLight")),
    alertHeavyMessage: messageField(t, t("panel.demand.alertHeavy")),
  });

export type DemandFormData = z.infer<ReturnType<typeof demandFormSchema>>;

/**
 * Description: Validates cross-field relationships for Demand form data.
 * Checks: at least 1 pair, pair completeness, trigger >= restore,
 * cross-level hierarchy, target > highest trigger.
 * @param {DemandFormData} data - The form data to validate
 * @param {TFunction} t - Translation function
 * @returns {string | null} First validation error message, or null if all pass
 */
export const validateDemandCrossFields = (data: DemandFormData, t: TFunction): string | null => {
  const isFilled = (val?: string) => val !== undefined && val !== "" && val !== EMPTY_DATA;
  const toNum = (val: string) => Number(val);

  const hasAtLeastOnePair = DEMAND_LEVEL_ORDER.some(
    (level) => isFilled(data[level.trigger] as string) || isFilled(data[level.restore] as string),
  );

  if (!hasAtLeastOnePair) {
    return t("validation.demand.atLeastOneTriggerOrRestore");
  }

  // ── 2. Pair completeness: if one filled, the other must be too ──
  for (const level of DEMAND_LEVEL_ORDER) {
    const triggerFilled = isFilled(data[level.trigger] as string);
    const restoreFilled = isFilled(data[level.restore] as string);
    if (triggerFilled && !restoreFilled) {
      return t("validation.demand.pairRequired", {
        field: t(`panel.demand.${level.restore}`),
      });
    }
    if (!triggerFilled && restoreFilled) {
      return t("validation.demand.pairRequired", {
        field: t(`panel.demand.${level.trigger}`),
      });
    }
  }

  // ── 3. Trigger >= Restore within the same level ──
  for (const level of DEMAND_LEVEL_ORDER) {
    if (isFilled(data[level.trigger] as string) && isFilled(data[level.restore] as string)) {
      const tNum = toNum(data[level.trigger] as string);
      const rNum = toNum(data[level.restore] as string);
      if (!isNaN(tNum) && !isNaN(rNum) && tNum < rNum) {
        return t("validation.demand.triggerGeRestore", {
          trigger: t(`panel.demand.${level.trigger}`),
          restore: t(`panel.demand.${level.restore}`),
          level: t(`table.demand.${level.labelKey}`),
          triggerShort: t("panel.demand.trigger"),
          restoreShort: t("panel.demand.restore"),
        });
      }
    }
  }

  // ── 4. Cross-level hierarchy ──
  const filledLevels = DEMAND_LEVEL_ORDER.filter(
    (level) => isFilled(data[level.trigger] as string) && isFilled(data[level.restore] as string),
  ).map((level) => ({
    ...level,
    triggerNum: toNum(data[level.trigger] as string),
    restoreNum: toNum(data[level.restore] as string),
  }));

  // 4a. Restore of level N must be > Trigger of level N-1
  for (let i = 1; i < filledLevels.length; i++) {
    const current = filledLevels[i];
    const lower = filledLevels[i - 1];
    if (
      !isNaN(current.restoreNum) &&
      !isNaN(lower.triggerNum) &&
      current.restoreNum <= lower.triggerNum
    ) {
      return t("validation.demand.crossLevelRestoreGtTrigger", {
        restore: t(`panel.demand.${current.restore}`),
        trigger: t(`panel.demand.${lower.trigger}`),
      });
    }
  }

  // 4b. Target must be > highest filled trigger value
  const targetNum = toNum(data.targetValue);
  if (!isNaN(targetNum) && filledLevels.length > 0) {
    const highest = filledLevels[filledLevels.length - 1];
    if (!isNaN(highest.triggerNum) && targetNum <= highest.triggerNum) {
      return t("validation.demand.targetGreaterThanTrigger", {
        field: t(`panel.demand.${highest.trigger}`),
      });
    }
  }

  return null;
};

// ─── ANALOG Schema ─────────────────────────────────────────────

export const analogFormSchema = (t: TFunction) =>
  z.object({
    ...baseTimeFields,
    upperLimitTrigger: numericString(t),
    upperLimitRestore: numericString(t),
    lowerLimitTrigger: numericString(t),
    lowerLimitRestore: numericString(t),
    upperLimitMessage: messageField(t, t("panel.analog.upperLimitMessage2")),
    lowerLimitMessage: messageField(t, t("panel.analog.lowerLimitMessage2")),
  });
// .superRefine((data, ctx) => {
//   const isFilled = (val?: string) => val !== undefined && val !== "" && val !== EMPTY_DATA;

//   // Pair completeness: if one filled, the other must be too
//   const upperFilled = isFilled(data.upperLimitTrigger) || isFilled(data.upperLimitRestore);
//   const lowerFilled = isFilled(data.lowerLimitTrigger) || isFilled(data.lowerLimitRestore);

//   // if (!upperFilled && !lowerFilled) {
//   //   ctx.addIssue({
//   //     code: z.ZodIssueCode.custom,
//   //     message: t("validation.analog.atLeastOnePair"),
//   //     path: ["upperLimitTrigger"],
//   //   });
//   // }

//   if (upperFilled && (!isFilled(data.upperLimitTrigger) || !isFilled(data.upperLimitRestore))) {
//     ctx.addIssue({
//       code: z.ZodIssueCode.custom,
//       message: !isFilled(data.upperLimitTrigger)
//         ? t("validation.analog.reqUpperTrigger")
//         : t("validation.analog.reqUpperRestore"),
//       path: [!isFilled(data.upperLimitTrigger) ? "upperLimitTrigger" : "upperLimitRestore"],
//     });
//   }

//   if (lowerFilled && (!isFilled(data.lowerLimitTrigger) || !isFilled(data.lowerLimitRestore))) {
//     ctx.addIssue({
//       code: z.ZodIssueCode.custom,
//       message: !isFilled(data.lowerLimitTrigger)
//         ? t("validation.analog.reqLowerTrigger")
//         : t("validation.analog.reqLowerRestore"),
//       path: [!isFilled(data.lowerLimitTrigger) ? "lowerLimitTrigger" : "lowerLimitRestore"],
//     });
//   }
// });

export type AnalogFormData = z.infer<ReturnType<typeof analogFormSchema>>;

// ─── SCHEDULE Schema ───────────────────────────────────────────

export const scheduleFormSchema = (t: TFunction, pointType?: string) => {
  const actionSchema = pointType === PointType.DO ? z.string() : numericString(t);

  return z.object({
    ...baseTimeFields,
    inTimeAction: actionSchema,
    endTimeAction: actionSchema,
    continuousLimitTime: z.string(),
  });
};

export type ScheduleFormData = z.infer<ReturnType<typeof scheduleFormSchema>>;

// ─── CYCLE Schema ──────────────────────────────────────────────

export const cycleFormSchema = (t: TFunction, pointType?: string) => {
  const actionSchema = pointType === PointType.DO ? z.string() : numericString(t);

  return z.object({
    ...baseTimeFields,
    cyclePatternId: z.string().min(1, { message: t("validation.cycle.patternRequired") }),
    inTimeAction: actionSchema,
    endTimeAction: actionSchema,
    continuousLimitTime: z.string(),
  });
};

export type CycleFormData = z.infer<ReturnType<typeof cycleFormSchema>>;
