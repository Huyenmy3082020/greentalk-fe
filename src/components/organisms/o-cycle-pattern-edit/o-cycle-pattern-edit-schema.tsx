import z from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";

export const cyclePatternItemSchema = z.object({
  cycleSurveillanceOrder: z.coerce.number(),
  cycleSurveillanceTime: z.coerce.number(),
});

export const cyclePatternEditSchema = (t: TFunction) =>
  z.object({
    cyclePatternId: z.number().int().optional(), // update mode

    cyclePatternName: z
      .string({ error: t("validation.nameRequired") })
      .min(1, t("validation.nameRequired"))
      .max(20, t("validation.nameMaxLength"))
      .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
        message: t("validation.nameInvalidChars"),
      })
      .refine((val) => val.trim() !== "", {
        message: t("validation.nameRequired"),
      })
      .trim(),
    note: z
      .string()
      .max(50, t("validation.noteMaxLength"))
      .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
        message: t("validation.noteInvalidChars"),
      })
      .refine((val) => val.split("\n").length <= 10, t("validation.noteMaxRow"))
      .optional(),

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
