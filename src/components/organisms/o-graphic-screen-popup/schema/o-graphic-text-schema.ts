import { z } from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX, PROHIBITED_GRAPHIC_REGEX } from "@/lib/constants";

export const createTextSchema = (t: TFunction) =>
  z.object({
    text: z
      .string()
      .max(60, { message: t("text.errors.textLabelMaxLength") })
      .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
        message: t("text.errors.invalidCharacter"),
      }),
    width: z
      .string()
      .max(3, { message: t("text.errors.textMaxWidthLength") })
      .refine((val) => !PROHIBITED_GRAPHIC_REGEX.test(val), {
        message: t("text.errors.textMaxWidthLengthInvalid"),
      }),
    height: z
      .string()
      .max(3, { message: t("text.errors.textMaxHeightLength") })
      .refine((val) => !PROHIBITED_GRAPHIC_REGEX.test(val), {
        message: t("text.errors.textMaxHeightLengthInvalid"),
      }),
  });

export type TextFormData = z.infer<ReturnType<typeof createTextSchema>>;
