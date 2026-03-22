import { z } from "zod";

import type { TFunction } from "i18next";

import { POSITIVE_INTEGER, PROHIBITED_CHARS_REGEX } from "@/lib/constants";

export const createScrollSchema = (t: TFunction, isSize: boolean) =>
  z
    .object({
      text: z
        .string()
        .max(60, { message: t("scrollText.errors.textLabelMaxLength") })
        .min(1, { message: t("scrollText.errors.textLabelInvalid") })
        .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
          message: t("scrollText.errors.invalidCharacter"),
        }),

      width: z
        .string()
        .trim()
        .min(1, { message: t("scrollText.errors.textWidthRequireInvalid") })
        .regex(POSITIVE_INTEGER, {
          message: t("scrollText.errors.textMaxWidthLength"),
        }),

      height: z
        .string()
        .trim()
        .min(1, { message: t("scrollText.errors.textHeightRequireInvalid") })
        .regex(POSITIVE_INTEGER, {
          message: t("scrollText.errors.textMaxHeightLength"),
        }),
    })
    .superRefine((data, ctx) => {
      if (!isSize) return;

      if (!data.width.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["width"],
          message: t("scrollText.errors.textWidthRequireInvalid"),
        });
      }

      if (!data.height.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["height"],
          message: t("scrollText.errors.textHeightRequireInvalid"),
        });
      }
    });

export type ScrollFormData = z.infer<ReturnType<typeof createScrollSchema>>;
