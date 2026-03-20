import { z } from "zod";

import type { TFunction } from "i18next";

import { POSITIVE_INTEGER } from "@/lib/constants";

export const createImageSchema = (t: TFunction) =>
  z.object({
    width: z
      .string()
      .trim()
      .min(1, { message: t("image.errors.textWidthRequireInvalid") })
      .regex(POSITIVE_INTEGER, { message: t("image.errors.textWidthMustBeNumber") })
      .refine((val) => Number(val) <= 999, {
        message: t("image.errors.textMaxWidthLength"),
      }),

    height: z
      .string()
      .trim()
      .min(1, { message: t("image.errors.textHeightRequireInvalid") })
      .regex(POSITIVE_INTEGER, { message: t("image.errors.textHeightMustBeNumber") })
      .refine((val) => Number(val) <= 999, {
        message: t("image.errors.textMaxHeightLength"),
      }),

    file: z.instanceof(File).optional(),
  });

export type ImageFormData = z.infer<ReturnType<typeof createImageSchema>>;
