import { z } from "zod";

import type { TFunction } from "i18next";

export const createImageSchema = (t: TFunction) =>
  z.object({
    width: z
      .string()
      .trim()
      .max(3, { message: t("image.errors.textMaxWidthLength") })
      .min(1, { message: t("image.errors.textWidthRequireInvalid") })
      .refine((val) => /^\d+$/.test(val), {
        message: t("image.errors.textWidthMustBeNumber"),
      }),

    height: z
      .string()
      .trim()
      .max(3, { message: t("image.errors.textMaxHeightLength") })
      .min(1, { message: t("image.errors.textHeightRequireInvalid") })
      .refine((val) => /^\d+$/.test(val), {
        message: t("image.errors.textHeightMustBeNumber"),
      }),

    file: z.instanceof(File).optional(),
  });

export type ImageFormData = z.infer<ReturnType<typeof createImageSchema>>;
