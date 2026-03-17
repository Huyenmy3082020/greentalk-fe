import { z } from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX, PROHIBITED_GRAPHIC_REGEX } from "@/lib/constants";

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
        .max(3, { message: t("text.errors.textMaxWidthLength") })
        .refine((val) => !val || !PROHIBITED_GRAPHIC_REGEX.test(val), {
          message: t("text.errors.textMaxWidthLengthInvalid"),
        }),

      height: z
        .string()
        .max(3, { message: t("text.errors.textMaxHeightLength") })
        .refine((val) => !val || !PROHIBITED_GRAPHIC_REGEX.test(val), {
          message: t("text.errors.textMaxHeightLengthInvalid"),
        }),
    })
    .superRefine((data, ctx) => {
      if (isSize) {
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
      }
    });

export type TextFormData = z.infer<ReturnType<typeof createTextSchema>>;
