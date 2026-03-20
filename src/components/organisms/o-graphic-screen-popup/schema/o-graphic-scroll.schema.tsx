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
        .min(1, { message: t("scrollText.errors.textWidthRequireInvalid") })
        .regex(POSITIVE_INTEGER, { message: t("scrollText.errors.textWidthMustBeNumber") })
        .refine((val) => Number(val) <= 999, {
          message: t("scrollText.errors.textMaxWidthLength"),
        }),

      height: z
        .string()
        .min(1, { message: t("scrollText.errors.textHeightRequireInvalid") })
        .regex(POSITIVE_INTEGER, { message: t("scrollText.errors.textHeightMustBeNumber") })
        .refine((val) => Number(val) <= 999, {
          message: t("scrollText.errors.textMaxHeightLength"),
        }),
    })
    .superRefine((data, ctx) => {
      if (isSize) {
        if (!data.height.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["height"],
            message: t("scrollText.errors.textHeightRequireInvalid"),
          });
        }
      }
    });

export type ScrollFormData = z.infer<ReturnType<typeof createScrollSchema>>;
