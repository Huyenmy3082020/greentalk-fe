import { z } from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX, PROHIBITED_GRAPHIC_REGEX } from "@/lib/constants";

export const createScorllSchema = (t: TFunction) =>
  z.object({
    text: z
      .string()
      .max(60, { message: t("scrollText.errors.textLabelMaxLength") })
      .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
        message: t("scrollText.errors.invalidCharacter"),
      }),
    width: z
      .string()
      .max(3, { message: t("scrollText.errors.textMaxWidthLength") })
      .refine((val) => !PROHIBITED_GRAPHIC_REGEX.test(val), {
        message: t("scrollText.errors.textMaxWidthLengthInvalid"),
      }),
    height: z
      .string()
      .max(3, { message: t("scrollText.errors.textMaxHeightLength") })
      .refine((val) => !PROHIBITED_GRAPHIC_REGEX.test(val), {
        message: t("scrollText.errors.textMaxHeightLengthInvalid"),
      }),
  });

export type TextScorllFormData = z.infer<ReturnType<typeof createScorllSchema>>;
