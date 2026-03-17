import { z } from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX, PROHIBITED_GRAPHIC_REGEX } from "@/lib/constants";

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
        .max(3, { message: t("scrollText.errors.textMaxWidthLength") })
        .min(1, { message: t("scrollText.errors.textWidthRequireInvalid") })
        .refine((val) => !PROHIBITED_GRAPHIC_REGEX.test(val), {
          message: t("scrollText.errors.textMaxWidthLengthInvalid"),
        }),

      height: z
        .string()
        .max(3, { message: t("scrollText.errors.textMaxHeightLength") })
        .refine((val) => !val || !PROHIBITED_GRAPHIC_REGEX.test(val), {
          message: t("scrollText.errors.textMaxHeightLengthInvalid"),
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
