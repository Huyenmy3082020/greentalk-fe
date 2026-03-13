import { z } from "zod";

import type { TFunction } from "i18next";

export const createGraphSchema = (t: TFunction) =>
  z.object({
    width: z.string().max(3, { message: t("graphic.errors.textMaxWidthLength") }),
    height: z.string().max(3, { message: t("graphic.errors.textMaxHeightLength") }),
  });

export type GraphFormData = z.infer<ReturnType<typeof createGraphSchema>>;
