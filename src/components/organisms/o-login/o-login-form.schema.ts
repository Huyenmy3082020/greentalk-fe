import z from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";

export const loginSchema = (t: TFunction) =>
  z.object({
    id: z
      .string({ error: t("validation.id.required") })
      .min(1, { error: t("validation.id.min") })
      .max(64, { error: t("validation.id.max") })
      .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
        message: t("validation.id.prohibitedCharacters"),
      }),
    password: z
      .string({ error: t("validation.password.required") })
      .min(1, { error: t("validation.password.min") })
      .max(64, { error: t("validation.password.max") })
      .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
        message: t("validation.password.prohibitedCharacters"),
      }),
    rememberMe: z.boolean(),
  });

export type LoginFormData = z.infer<ReturnType<typeof loginSchema>>;
