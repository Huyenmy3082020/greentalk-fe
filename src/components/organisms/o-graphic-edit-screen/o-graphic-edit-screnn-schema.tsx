import { z } from "zod";

import type { TFunction } from "i18next";

import { POSITIVE_INTEGER, PROHIBITED_GRAPHIC_REGEX } from "@/lib/constants";

export const createGraphicFormSchema = (t: TFunction) =>
  z.object({
    graphicName: z
      .string()
      .min(1, { message: t("validation.graphicNameRequired") })
      .max(60, { message: t("validation.graphicNameMaxLength") })
      .refine((val) => !PROHIBITED_GRAPHIC_REGEX.test(val), {
        message: t("validation.graphicNameInvalidChars"),
      }),

    displayOrder: z
      .string()
      .min(1, { message: t("validation.displayOrderRequired") })
      .regex(POSITIVE_INTEGER, { message: t("validation.displayOrderInteger") })
      .refine((val) => Number(val) <= 999, {
        message: t("validation.displayOrderMaxLength"),
      }),

    popupEnabled: z.boolean(),
  });

export type GraphicFormData = z.infer<ReturnType<typeof createGraphicFormSchema>>;
