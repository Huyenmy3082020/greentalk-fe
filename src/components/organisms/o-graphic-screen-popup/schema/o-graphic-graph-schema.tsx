import { z } from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_GRAPHIC_REGEX } from "@/lib/constants";

export const createGraphSchema = (t: TFunction) =>
  z.object({
    width: z
      .string()
      .max(3, { message: t("graphic.errors.textMaxWidthLength") })
      .refine((val) => !PROHIBITED_GRAPHIC_REGEX.test(val), {
        message: t("graphic.errors.textMaxWidthLengthInvalid"),
      }),
    height: z
      .string()
      .max(3, { message: t("graphic.errors.textMaxHeightLength") })
      .refine((val) => !PROHIBITED_GRAPHIC_REGEX.test(val), {
        message: t("graphic.errors.textMaxHeightLengthInvalid"),
      }),
  });

export type GraphFormData = z.infer<ReturnType<typeof createGraphSchema>>;
