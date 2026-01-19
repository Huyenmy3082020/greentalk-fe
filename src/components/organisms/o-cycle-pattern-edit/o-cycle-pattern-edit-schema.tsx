import z from "zod";

import type { TFunction } from "i18next";

export const cyclePatternItemSchema = z.object({
  cycleSurveillanceOrder: z.coerce.number(),
  cycleSurveillanceTime: z.coerce.number(),
});

export const cyclePatternEditSchema = (t: TFunction) =>
  z.object({
    cyclePatternId: z.number().int().optional(), // >= 0 = update mode
    cyclePatternName: z
      .string({ error: t("validation.nameRequired") })
      .min(1, t("validation.nameRequired"))
      .max(16, t("validation.nameMaxLength")),
    note: z.string().max(50, t("validation.noteMaxLength")).optional(),
    cycleSurveillanceTimes: z
      .array(cyclePatternItemSchema)
      .refine((items) => {
        const totalTime = items.reduce((sum, item) => sum + item.cycleSurveillanceTime, 0);
        return totalTime === 30 || totalTime === 60;
      }, t("validation.totalTimeInvalid"))
      .default([]),
  });

export type CyclePatternEditForm = z.infer<ReturnType<typeof cyclePatternEditSchema>>;
export type CyclePatternEditItem = z.infer<typeof cyclePatternItemSchema>;
