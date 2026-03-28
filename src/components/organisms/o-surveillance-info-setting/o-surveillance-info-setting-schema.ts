import z from "zod";

import type { TFunction } from "i18next";

import { NUMERIC_PATTERN, PROHIBITED_CHARS_REGEX } from "@/lib/constants";

const numericString = (t: TFunction) =>
  z.string().refine((val) => val === "" || NUMERIC_PATTERN.test(val), {
    message: t("validation.numericFormat"),
  });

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
        .refine((val) => NUMERIC_PATTERN.test(val), {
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
          message:
            data.upperLimitTrigger === ""
              ? t("validation.analog.reqUpperTrigger")
              : t("validation.analog.reqUpperRestore"),
          path: [data.upperLimitTrigger === "" ? "upperLimitTrigger" : "upperLimitRestore"],
        });
      }

      if (lowerFilled && (data.lowerLimitTrigger === "" || data.lowerLimitRestore === "")) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            data.lowerLimitTrigger === ""
              ? t("validation.analog.reqLowerTrigger")
              : t("validation.analog.reqLowerRestore"),
          path: [data.lowerLimitTrigger === "" ? "lowerLimitTrigger" : "lowerLimitRestore"],
        });
      }
    });

export type AnalogFormData = z.infer<ReturnType<typeof analogFormSchema>>;

// ─── SCHEDULE Schema ───────────────────────────────────────────

export const scheduleFormSchema = (t: TFunction, pointType?: string) => {
  const actionSchema = pointType === "Do" ? z.string() : numericString(t);

  return z
    .object({
      ...baseTimeFields,
      inTimeAction: actionSchema,
      endTimeAction: actionSchema,
      continuousLimitTime: z.string(),
    })
    .superRefine((data, ctx) => {
      // At least one control action must be non-empty
      if (!data.inTimeAction && !data.endTimeAction) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.schedule.atLeastOneAction"),
          path: ["endTimeAction"],
        });
      }
    });
};

export type ScheduleFormData = z.infer<ReturnType<typeof scheduleFormSchema>>;

// ─── CYCLE Schema ──────────────────────────────────────────────

export const cycleFormSchema = (t: TFunction, pointType?: string) => {
  const actionSchema = pointType === "Do" ? z.string() : numericString(t);

  return z
    .object({
      ...baseTimeFields,
      cyclePatternId: z.string().min(1, { message: t("validation.cycle.patternRequired") }),
      inTimeAction: actionSchema,
      endTimeAction: actionSchema,
      continuousLimitTime: z.string(),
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
};

export type CycleFormData = z.infer<ReturnType<typeof cycleFormSchema>>;
