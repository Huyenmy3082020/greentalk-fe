import { z } from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_GRAPHIC_REGEX } from "@/lib/constants";

export const createImageSchema = (t: TFunction) =>
  z.object({
    width: z
      .string()
      .max(3, { message: t("image.errors.textMaxWidthLength") })
      .min(1, { message: t("image.errors.textWidthRequireInvalid") })
      .refine((val) => !PROHIBITED_GRAPHIC_REGEX.test(val), {
        message: t("image.errors.textMaxWidthLengthInvalid"),
      }),
    height: z
      .string()
      .max(3, { message: t("image.errors.textMaxHeightLength") })
      .min(1, { message: t("image.errors.textHeightRequireInvalid") })
      .refine((val) => !PROHIBITED_GRAPHIC_REGEX.test(val), {
        message: t("image.errors.textMaxHeightLengthInvalid"),
      }),
    file: z.instanceof(File).optional(),
  });

export type ImageFormData = z.infer<ReturnType<typeof createImageSchema>>;
