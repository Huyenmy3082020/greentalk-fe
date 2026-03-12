import { z } from "zod";

import type { TFunction } from "i18next";

export const createImageSchema = (t: TFunction) =>
  z.object({
    width: z.string().max(3, { message: t("image.errors.textMaxWidthLength") }),

    height: z.string().max(3, { message: t("image.errors.textMaxHeightLength") }),

    file: z.instanceof(File, { message: t("image.errors.required") }),
  });

export type ImageFormData = z.infer<ReturnType<typeof createImageSchema>>;
