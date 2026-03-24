import z from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";

/** Numeric string: max 6 integer digits, max 4 decimal digits, optional negative */
const numericPattern = /^-?\d{1,6}(\.\d{1,4})?$/;

/**
 * Reusable numeric string validator
 */
const numericString = (t: TFunction) =>
  z.string().refine((val) => val === "" || numericPattern.test(val), {
    message: t("validation.numericFormat"),
  });

/**
 * Reusable message field validator (max 30 chars, no prohibited chars)
 */
const messageField = (t: TFunction) =>
  z
    .string()
    .max(30, { message: t("validation.message.maxLength", { max: 30 }) })
    .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
      message: t("validation.message.prohibitChar"),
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

export const demandFormSchema = (t: TFunction) =>
  z
    .object({
      ...baseTimeFields,
      targetValue: z
        .string()
        .min(1, { message: t("validation.demand.targetRequired") })
        .refine((val) => numericPattern.test(val), {
          message: t("validation.numericFormat"),
        }),
      noteLightTrigger: numericString(t),
      noteLightRestore: numericString(t),
      noteHeavyTrigger: numericString(t),
      noteHeavyRestore: numericString(t),
      alertLightTrigger: numericString(t),
      alertLightRestore: numericString(t),
      alertHeavyTrigger: numericString(t),
      alertHeavyRestore: numericString(t),
      noteLightMessage: messageField(t),
      noteHeavyMessage: messageField(t),
      alertLightMessage: messageField(t),
      alertHeavyMessage: messageField(t),
    })
    .superRefine((data, ctx) => {
      // At least 1 alert pair must be filled
      const pairs = [
        { trigger: data.noteLightTrigger, restore: data.noteLightRestore },
        { trigger: data.noteHeavyTrigger, restore: data.noteHeavyRestore },
        { trigger: data.alertLightTrigger, restore: data.alertLightRestore },
        { trigger: data.alertHeavyTrigger, restore: data.alertHeavyRestore },
      ];
      const hasAtLeastOnePair = pairs.some((p) => p.trigger !== "" && p.restore !== "");
      if (!hasAtLeastOnePair) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.demand.atLeastOnePair"),
          path: ["noteLightTrigger"],
        });
      }

      // Each pair: trigger >= restore
      pairs.forEach((pair, index) => {
        if (pair.trigger && pair.restore) {
          const triggerVal = parseFloat(pair.trigger);
          const restoreVal = parseFloat(pair.restore);
          if (!isNaN(triggerVal) && !isNaN(restoreVal) && triggerVal < restoreVal) {
            const fields = [
              "noteLightTrigger",
              "noteHeavyTrigger",
              "alertLightTrigger",
              "alertHeavyTrigger",
            ];
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t("validation.demand.triggerGeRestore"),
              path: [fields[index]],
            });
          }
        }
      });

      // Cross-validation: alertHeavy > alertLight > noteHeavy > noteLight
      const values = [
        { key: "noteLightTrigger", val: parseFloat(data.noteLightTrigger) },
        { key: "noteHeavyTrigger", val: parseFloat(data.noteHeavyTrigger) },
        { key: "alertLightTrigger", val: parseFloat(data.alertLightTrigger) },
        { key: "alertHeavyTrigger", val: parseFloat(data.alertHeavyTrigger) },
      ].filter((v) => !isNaN(v.val));

      for (let i = 1; i < values.length; i++) {
        if (values[i].val <= values[i - 1].val) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("validation.demand.crossLevel"),
            path: [values[i].key],
          });
        }
      }
    });

export type DemandFormData = z.infer<ReturnType<typeof demandFormSchema>>;

// ─── ANALOG Schema ─────────────────────────────────────────────

export const analogFormSchema = (t: TFunction) =>
  z
    .object({
      ...baseTimeFields,
      upperLimitTrigger: numericString(t),
      upperLimitRestore: numericString(t),
      lowerLimitTrigger: numericString(t),
      lowerLimitRestore: numericString(t),
      upperLimitMessage: messageField(t),
      lowerLimitMessage: messageField(t),
    })
    .superRefine((data, ctx) => {
      // Pair completeness: if one filled, the other must be too
      const upperFilled = data.upperLimitTrigger !== "" || data.upperLimitRestore !== "";
      const lowerFilled = data.lowerLimitTrigger !== "" || data.lowerLimitRestore !== "";

      if (!upperFilled && !lowerFilled) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.analog.atLeastOnePair"),
          path: ["upperLimitTrigger"],
        });
      }

      if (upperFilled && (data.upperLimitTrigger === "" || data.upperLimitRestore === "")) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.analog.pairRequired"),
          path: [data.upperLimitTrigger === "" ? "upperLimitTrigger" : "upperLimitRestore"],
        });
      }

      if (lowerFilled && (data.lowerLimitTrigger === "" || data.lowerLimitRestore === "")) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.analog.pairRequired"),
          path: [data.lowerLimitTrigger === "" ? "lowerLimitTrigger" : "lowerLimitRestore"],
        });
      }

      // Upper: trigger > restore
      const ut = parseFloat(data.upperLimitTrigger);
      const ur = parseFloat(data.upperLimitRestore);
      if (!isNaN(ut) && !isNaN(ur) && ut <= ur) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.analog.upperTriggerGtRestore"),
          path: ["upperLimitTrigger"],
        });
      }

      // Lower: trigger < restore
      const lt = parseFloat(data.lowerLimitTrigger);
      const lr = parseFloat(data.lowerLimitRestore);
      if (!isNaN(lt) && !isNaN(lr) && lt >= lr) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.analog.lowerTriggerLtRestore"),
          path: ["lowerLimitTrigger"],
        });
      }

      // Cross: upperRestore >= lowerRestore
      if (!isNaN(ur) && !isNaN(lr) && ur < lr) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.analog.upperRestoreGeLowerRestore"),
          path: ["upperLimitRestore"],
        });
      }
    });

export type AnalogFormData = z.infer<ReturnType<typeof analogFormSchema>>;

// ─── SCHEDULE Schema ───────────────────────────────────────────

export const scheduleFormSchema = (t: TFunction) =>
  z
    .object({
      ...baseTimeFields,
      inTimeAction: z.string(),
      endTimeAction: z.string(),
      continuousLimitTime: z.string().min(1),
    })
    .superRefine((data, ctx) => {
      // At least one control action must be non-empty
      if (!data.inTimeAction && !data.endTimeAction) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.schedule.atLeastOneAction"),
          path: ["inTimeAction"],
        });
      }
    });

export type ScheduleFormData = z.infer<ReturnType<typeof scheduleFormSchema>>;

// ─── CYCLE Schema ──────────────────────────────────────────────

export const cycleFormSchema = (t: TFunction) =>
  z
    .object({
      ...baseTimeFields,
      cyclePatternId: z.string().min(1, { message: t("validation.cycle.patternRequired") }),
      inTimeAction: z.string(),
      endTimeAction: z.string(),
      continuousLimitTime: z.string().min(1),
    })
    .superRefine((data, ctx) => {
      // At least one control action must be non-empty
      if (!data.inTimeAction && !data.endTimeAction) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.schedule.atLeastOneAction"),
          path: ["inTimeAction"],
        });
      }
    });

export type CycleFormData = z.infer<ReturnType<typeof cycleFormSchema>>;
