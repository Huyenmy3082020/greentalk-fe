import { z } from "zod";

import { alarmSettingsSchema } from "../o-account-settings/o-account-settings-schema";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";

/**
 * Email alarm config validation schema
 */

/**
 * Change password form schema
 */
export const userSchema = (t: TFunction) =>
  z
    .object({
      userId: z
        .string()
        .min(1, { message: t("validation.userIdRequired", { ns: "user" }) })
        .max(16, { message: t("validation.userIdMaxLength", { ns: "user" }) })
        .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
          message: t("validation.userIdInvalidChars", { ns: "user" }),
        }),
      userName: z
        .string()
        .min(1, { message: t("validation.userNameRequired", { ns: "user" }) })
        .max(24, { message: t("validation.userNameMaxLength", { ns: "user" }) })
        .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
          message: t("validation.userNameInvalidChars", { ns: "user" }),
        }),
      password: z
        .string()
        .min(1, { message: t("validation.passwordRequired", { ns: "user" }) })
        .max(32, { message: t("validation.passwordMaxLength", { ns: "user" }) })
        .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
          message: t("validation.passwordInvalidChars", { ns: "user" }),
        }),
      userType: z.string().min(1, { message: t("validation.userTypeRequired", { ns: "user" }) }),
      selectedGroups: z.array(z.string()),
      selectedMenus: z.array(z.string()),
      menuItemId: z.array(z.number()),
      groupId: z.array(z.number()),
    })
    .merge(alarmSettingsSchema(t));

export type UserFormData = z.infer<ReturnType<typeof userSchema>>;
