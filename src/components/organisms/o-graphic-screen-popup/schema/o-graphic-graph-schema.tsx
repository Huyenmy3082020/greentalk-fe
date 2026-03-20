import { z } from "zod";

import type { TFunction } from "i18next";

import { POSITIVE_INTEGER } from "@/lib/constants";

export const createGraphSchema = (t: TFunction) =>
  z.object({
    width: z
      .string()
      .trim()
      .min(1, { message: t("graphic.errors.textWidthRequireInvalid") })
      .regex(POSITIVE_INTEGER, { message: t("graphic.errors.textWidthMustBeNumber") })
      .refine((val) => Number(val) <= 999, {
        message: t("graphic.errors.textMaxWidthLength"),
      }),

    height: z
      .string()
      .trim()
      .min(1, { message: t("graphic.errors.textHeightRequireInvalid") })
      .regex(POSITIVE_INTEGER, { message: t("graphic.errors.textHeightMustBeNumber") })
      .refine((val) => Number(val) <= 999, {
        message: t("graphic.errors.textMaxHeightLength"),
      }),
  });

export type GraphFormData = z.infer<ReturnType<typeof createGraphSchema>>;
