import z from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";

export const surveillanceTermBasicSchema = (t: TFunction) =>
  z.object({
    regSurName: z
      .string()
      .min(1, { message: t("validation.regSurName.required") })
      .max(30, { message: t("validation.regSurName.maxLength", { max: 30 }) })
      .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
        message: t("validation.regSurName.prohibitChar"),
      }),
    regScheduleCycleType: z.string().optional(),
    regScheduleCycleTypeName: z.string().optional(),
    regCycle: z.string().optional(),
    regMask: z.string().optional(),
    regDemandUnit: z.string().optional(),
    regDemandUnitName: z.string().optional(),
    regUseAi: z.string().optional(),
    regUseAiName: z.string().optional(),
    regAverageCalculation: z.string().optional(),
    regAverageCalculationName: z.string().optional(),
  });

export type SurveillanceTermBasicFormData = z.infer<ReturnType<typeof surveillanceTermBasicSchema>>;
