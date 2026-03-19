import z from "zod";

import type { ScheduleCycleType, SurveillanceTermAverageType } from "@/types";
import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";

export const surveillanceTermBasicSchema = (t: TFunction) =>
  z.object({
    // periodGroupName — UPDATE
    periodGroupName: z
      .string()
      .min(1, { message: t("validation.regSurName.required") })
      .max(30, { message: t("validation.regSurName.maxLength", { max: 30 }) })
      .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
        message: t("validation.regSurName.prohibitChar"),
      }),

    // scheduleCycleType — UPDATE (bị lock sau khi có periodGroupId)
    scheduleCycleType: z.custom<ScheduleCycleType>().optional(),
    dispScheduleCycleType: z.string().optional(), // display only
    dispScheduleCycleName: z.string().optional(), // display only
    // cycle — KHÔNG UPDATE (サイクルは更新対象外)
    cycle: z.string().optional(),

    // maskTime — UPDATE
    maskTime: z.string().optional(),

    // demandUnitId — UPDATE
    demandUnitId: z.string().optional(),
    dispDemandUnitName: z.string().optional(), // display only

    // demandAiId — UPDATE
    demandAiId: z.string().optional(),
    dispDemandAiName: z.string().optional(), // display only

    // averageCalculationId — UPDATE
    averageCalculationId: z.custom<SurveillanceTermAverageType>().optional(),
    dispAverageCalculationName: z.string().optional(), // display only
  });

export type SurveillanceTermBasicFormData = z.infer<ReturnType<typeof surveillanceTermBasicSchema>>;
