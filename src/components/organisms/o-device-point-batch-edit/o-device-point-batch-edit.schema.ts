import z from "zod";

import { DIGIT_TYPES } from "./o-device-point-batch-edit.constant";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";
import { DevicePointPattern, DevicePointStatus, type DevicePointPatternType } from "@/types";

const pointFieldSchema = z.object({
  deviceDataId: z.number(),
  pointId: z.number().nullable(),
  pointType: z.string(),
  pointName: z.string(),
  pointStatus: z.enum([DevicePointStatus.NORMAL, DevicePointStatus.LEAVING]),
  integral: z.string(),
  fractional: z.string(),
  makeChecked: z.boolean(),
  updateChecked: z.boolean(),
  deleteChecked: z.boolean(),
});

export type DevicePointBatchFormPoint = z.infer<typeof pointFieldSchema>;

export const createDevicePointBatchEditSchema = (t: TFunction) =>
  z.object({
    points: z.array(pointFieldSchema).superRefine((points, ctx) => {
      points.forEach((point, index) => {
        const isNew = point.pointId === null;
        const shouldValidate = isNew ? point.makeChecked : point.updateChecked;
        // Skip rows that are not selected or are marked for deletion
        if (!shouldValidate || point.deleteChecked) return;

        // ── pointName ──────────────────────────────────────────────
        if (!point.pointName) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("errors.pointNameRequired"),
            path: [index, "pointName"],
          });
        } else if (PROHIBITED_CHARS_REGEX.test(point.pointName)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("errors.pointNameProhibited"),
            path: [index, "pointName"],
          });
        } else if (point.pointName.length > 20) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("errors.pointNameTooLong"),
            path: [index, "pointName"],
          });
        }

        // ── integral / fractional — only for Ai, Ao, Pi ───────────
        if (!DIGIT_TYPES.has(point.pointType)) return;

        if (!point.integral) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("errors.blank"),
            path: [index, "integral"],
          });
        } else if (!/^\d+$/.test(point.integral)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("errors.notNumber"),
            path: [index, "integral"],
          });
        } else if (point.integral.length > 1) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("errors.integralZero"),
            path: [index, "integral"],
          });
        } else if (Number(point.integral) === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("errors.pointNameProhibited"),
            path: [index, "integral"],
          });
        }

        if (point.fractional === "" || point.fractional === null) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("errors.blank"),
            path: [index, "fractional"],
          });
        } else if (!/^\d+$/.test(point.fractional)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("errors.notNumber"),
            path: [index, "fractional"],
          });
        } else if (point.fractional.length > 1) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("errors.fractionalZero"),
            path: [index, "fractional"],
          });
        } else if (Number(point.fractional) > 4) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("errors.fractionalRange"),
            path: [index, "fractional"],
          });
        }
      });
    }),
  });

export type DevicePointBatchEditFormData = z.infer<
  ReturnType<typeof createDevicePointBatchEditSchema>
>;

export const devicePointBatchEditPatternSchema = (t: TFunction) =>
  z.object({
    deviceName: z
      .string()
      .max(20, {
        error: t("errors.nameTooLong"),
      })
      .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
        message: t("alerts.patternIllegal"),
      }),
    pattern: z.custom<DevicePointPatternType>().default(DevicePointPattern.DEVICE_DATA_NAME),
  });

export type DevicePointBatchEditPatternFormData = z.infer<
  ReturnType<typeof devicePointBatchEditPatternSchema>
>;
