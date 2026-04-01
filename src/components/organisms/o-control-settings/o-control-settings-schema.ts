import z from "zod";

import { hasProhibitedCharacter, validateAoValue } from "./o-control-settings.helper";

import type { TFunction } from "i18next";

import { ControlSettingsModeValue, PointType, type PointControlSettings } from "@/types";

const baseSchema = z.object({
  selectedPoints: z.custom<PointControlSettings[]>().default([]),
  groupId: z.string().optional().default(""),
  pointType: z.string().optional().default(""),
  pointTypeName: z.string().optional().default(""),
  unitId: z.string().optional().default(""),
  unitName: z.string().optional().default(""),
});

const batchSchema = baseSchema.extend({
  mode: z.literal(ControlSettingsModeValue.BATCH),
  batchAoValue: z.string(),
  batchDoValue: z.string(),
});

const individualSchema = baseSchema.extend({
  mode: z.literal(ControlSettingsModeValue.INDIVIDUAL),
  settingValues: z.record(z.string(), z.string().optional().default("")),
});

export const controlSettingsBaseSchema = z.discriminatedUnion("mode", [
  batchSchema,
  individualSchema,
]);

export type ControlSettingsFormValues = z.infer<typeof controlSettingsBaseSchema>;

export function createControlSettingsSchema(t: TFunction) {
  return z.discriminatedUnion("mode", [
    batchSchema.superRefine((data, ctx) => {
      const aoRows = data.selectedPoints.filter((r) => r.pointTypeName === PointType.AO);
      if (aoRows.length === 0) return;

      const minSigL = Math.min(...aoRows.map((r) => parseInt(r.significantL, 10)));
      const minSigR = Math.min(...aoRows.map((r) => parseInt(r.significantR, 10)));

      if (!data.batchAoValue.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("msg.invalidAoValue", { sigL: minSigL, sigR: minSigR }),
          path: ["batchAoValue"],
        });
        return;
      }

      if (aoRows.length > 0 && data.batchAoValue) {
        if (hasProhibitedCharacter(data.batchAoValue)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("msg.prohibitedChar"),
            path: ["batchAoValue"],
          });
          return;
        }
        if (!validateAoValue(data.batchAoValue, String(minSigL), String(minSigR))) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("msg.invalidAoValue", { sigL: minSigL, sigR: minSigR }),
            path: ["batchAoValue"],
          });
        }
      }
    }),

    individualSchema.superRefine((data, ctx) => {
      const aoRows = data?.selectedPoints.filter((r) => r.pointTypeName === PointType.AO);
      for (const row of aoRows) {
        const val = data.settingValues[row.pointId] ?? "";
        const significantL = row.significantL;
        const significantR = row.significantR;
        if (!val.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("msg.invalidEntered"),
            path: ["settingValues", row.pointId],
          });
        } else if (hasProhibitedCharacter(val)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("msg.prohibitedChar"),
            path: ["settingValues", row.pointId],
          });
        } else if (!validateAoValue(val, significantL, significantR)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("msg.invalidEntered"),
            path: ["settingValues", row.pointId],
          });
        }
      }
    }),
  ]);
}
