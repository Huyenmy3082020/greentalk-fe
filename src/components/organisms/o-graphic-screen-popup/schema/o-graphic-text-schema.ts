import { z } from "zod";

import type { TFunction } from "i18next";

import { POSITIVE_INTEGER, PROHIBITED_CHARS_REGEX } from "@/lib/constants";

export const createTextSchema = (t: TFunction, isSize: boolean) =>
  z
    .object({
      text: z
        .string()
        .max(60, { message: t("text.errors.textLabelMaxLength") })
        .min(1, { message: t("scrollText.errors.textLabelInvalid") })
        .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
          message: t("text.errors.invalidCharacter"),
        }),

      width: z
        .string()
        .min(1, { message: t("text.errors.textWidthRequireInvalid") })
        .regex(POSITIVE_INTEGER, { message: t("text.errors.textWidthMustBeNumber") })
        .refine((val) => Number(val) <= 999, {
          message: t("text.errors.textMaxWidthLength"),
        }),

      height: z
        .string()
        .min(1, { message: t("text.errors.textHeightRequireInvalid") })
        .regex(POSITIVE_INTEGER, { message: t("text.errors.textHeightMustBeNumber") })
        .refine((val) => Number(val) <= 999, {
          message: t("text.errors.textMaxHeightLength"),
        }),
    })
    .superRefine((data, ctx) => {
      if (!isSize) return;

      if (!data.width.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["width"],
          message: t("text.errors.textWidthRequireInvalid"),
        });
      }

      if (!data.height.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["height"],
          message: t("text.errors.textHeightRequireInvalid"),
        });
      }
    });

export type TextFormData = z.infer<ReturnType<typeof createTextSchema>>;
