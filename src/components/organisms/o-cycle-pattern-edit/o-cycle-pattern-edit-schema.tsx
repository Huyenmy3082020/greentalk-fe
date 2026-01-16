import z from "zod";

import type { TFunction } from "i18next";

export const CyclePatternItemSchema = z.object({
  cycleSurveillanceOrder: z.coerce.number(),
  cycleSurveillanceTime: z.coerce.number(),
});

export const CyclePatternEditSchema = (t: TFunction) =>
  z.object({
    cyclePatternId: z.number().int().optional(), // >= 0 = update mode
    cyclePatternName: z
      .string({ error: t("validation.nameRequired") })
      .min(1, t("validation.nameRequired")),
    note: z.string().optional(),
    cyclePatternTimes: z.array(CyclePatternItemSchema).default([]),
  });

export type CyclePatternEditForm = z.infer<ReturnType<typeof CyclePatternEditSchema>>;
export type CyclePatternEditItem = z.infer<typeof CyclePatternItemSchema>;
