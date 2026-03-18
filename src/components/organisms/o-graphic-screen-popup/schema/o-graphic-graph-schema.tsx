import { z } from "zod";

import type { TFunction } from "i18next";

export const createGraphSchema = (t: TFunction) =>
  z.object({
    width: z
      .string()
      .trim()
      .max(3, { message: t("graphic.errors.textMaxWidthLength") })
      .min(1, { message: t("graphic.errors.textWidthRequireInvalid") })
      .refine((val) => /^\d+$/.test(val), {
        message: t("graphic.errors.textWidthMustBeNumber"),
      }),

    height: z
      .string()
      .trim()
      .max(3, { message: t("graphic.errors.textMaxHeightLength") })
      .min(1, { message: t("graphic.errors.textHeightRequireInvalid") })
      .refine((val) => /^\d+$/.test(val), {
        message: t("graphic.errors.textHeightMustBeNumber"),
      }),
  });

export type GraphFormData = z.infer<ReturnType<typeof createGraphSchema>>;
