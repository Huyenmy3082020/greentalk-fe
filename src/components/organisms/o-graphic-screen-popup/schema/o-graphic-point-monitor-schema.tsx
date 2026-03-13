import { z } from "zod";

export function createPointSchema(t: (key: string) => string) {
  return z.object({
    x: z
      .string()
      .min(1, t("point.validation.required"))
      .refine((val) => !Number.isNaN(Number(val)), {
        message: t("point.validation.number"),
      }),

    y: z
      .string()
      .min(1, t("point.validation.required"))
      .refine((val) => !Number.isNaN(Number(val)), {
        message: t("point.validation.number"),
      }),

    size: z
      .string()
      .min(1, t("point.validation.required"))
      .refine((val) => !Number.isNaN(Number(val)) && Number(val) > 0, {
        message: t("point.validation.positiveNumber"),
      }),
  });
}

export type PointFormData = z.infer<ReturnType<typeof createPointSchema>>;
