import { z } from "zod";

import type { TFunction } from "i18next";

/**
 * Tạo Zod schema cho form scale (Max/Min inputs)
 * @param t - i18next translation function
 * @returns Zod schema object
 */
export const createScaleSchema = (t: TFunction) =>
  z
    .object({
      maxValue: z
        .string()
        .refine((v) => v.trim() === "" || v.length <= 7, t("validation.maxLength"))
        .refine(
          (v) => v.trim() === "" || /^[+-]?\d+(\.\d+)?$/.test(v.trim()),
          t("validation.invalidValue"),
        )
        .refine((v) => v.trim() === "" || Number.isFinite(Number(v)), t("validation.invalidValue")),
      minValue: z
        .string()
        .refine((v) => v.trim() === "" || v.length <= 7, t("validation.maxLength"))
        .refine(
          (v) => v.trim() === "" || /^[+-]?\d+(\.\d+)?$/.test(v.trim()),
          t("validation.invalidValue"),
        )
        .refine((v) => v.trim() === "" || Number.isFinite(Number(v)), t("validation.invalidValue")),
    })
    .superRefine((data, ctx) => {
      const maxTrimmed = data.maxValue.trim();
      const minTrimmed = data.minValue.trim();
      if (
        maxTrimmed !== "" &&
        minTrimmed !== "" &&
        Number.isFinite(Number(maxTrimmed)) &&
        Number.isFinite(Number(minTrimmed)) &&
        Number(maxTrimmed) <= Number(minTrimmed)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.invalidValue"),
          path: ["minValue"],
        });
      }
    });

/** Inferred type từ scale schema */
export type ScaleFormValues = z.infer<ReturnType<typeof createScaleSchema>>;
