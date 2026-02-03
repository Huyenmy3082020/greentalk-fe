import { z } from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";

/**
 * Email alarm config validation schema
 */
/**
 * Email alarm config validation schema
 */
export const emailAlarmConfigSchema = (t: TFunction) =>
  z.object({
    email: z
      .string()
      .max(256, { message: t("validation.emailMaxLength", { ns: "account" }) })
      .refine(
        (val) =>
          val === "" || /^[a-z0-9][-a-z0-9._']{0,62}[a-z0-9]@[a-z0-9.-]+\.[a-z]{2,}$/.test(val),
        {
          message: t("validation.emailInvalid", { ns: "account" }),
        },
      ),
    startTime: z.number(),
    endTime: z.number(),
    daysOfWeek: z.array(z.number().min(0).max(6)),
  });

export const alarmSettingsSchema = (t: TFunction) =>
  z.object({
    popupEnabled: z.boolean(),
    emailConfigs: z.array(emailAlarmConfigSchema(t)),
  });

/**
 * Account settings form schema for all tabs
 */
export const accountSettingsSchema = (t: TFunction) =>
  z
    .object({
      // Basic Info Tab
      username: z
        .string()
        .min(1, { message: t("validation.usernameRequired", { ns: "account" }) })
        .max(24, { message: t("validation.usernameMaxLength", { ns: "account" }) })
        .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
          message: t("validation.usernameInvalidChars", { ns: "account" }),
        }),
      menuItemId: z.coerce.number(),
    })
    .merge(alarmSettingsSchema(t));

/**
 * Change password form schema
 */
export const changePasswordSchema = (t: TFunction) =>
  z
    .object({
      currentPassword: z
        .string()
        .min(1, {
          message: t("changePassword.validation.requiredCurrentPassword", { ns: "account" }),
        })
        .max(32, {
          message: t("changePassword.validation.passwordMaxLength", { ns: "account" }),
        })
        .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
          message: t("changePassword.validation.passwordInvalidChars", { ns: "account" }),
        }),
      newPassword: z
        .string()
        .min(1, { message: t("changePassword.validation.requiredNewPassword", { ns: "account" }) })
        .max(32, {
          message: t("changePassword.validation.newPasswordMaxLength", { ns: "account" }),
        })
        .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
          message: t("changePassword.validation.newPasswordInvalidChars", { ns: "account" }),
        }),
      confirmNewPassword: z
        .string()
        .min(1, {
          message: t("changePassword.validation.requiredConfirmNewPassword", { ns: "account" }),
        })
        .max(32, {
          message: t("changePassword.validation.confirmNewPasswordMaxLength", { ns: "account" }),
        })
        .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
          message: t("changePassword.validation.confirmNewPasswordInvalidChars", { ns: "account" }),
        }),
    })
    .superRefine(({ newPassword, confirmNewPassword }, ctx) => {
      // Only validate password match if user has started typing in confirmNewPassword
      // This improves UX by not showing mismatch error until user touches confirm field
      if (confirmNewPassword && newPassword !== confirmNewPassword) {
        const message = t("changePassword.validation.passwordMismatch", { ns: "account" });
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message,
          path: ["newPassword"],
        });
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message,
          path: ["confirmNewPassword"],
        });
      }
    });

export type ChangePasswordFormData = z.infer<ReturnType<typeof changePasswordSchema>>;
export type AccountSettingsFormData = z.infer<ReturnType<typeof accountSettingsSchema>>;
export type AlarmSettingsFormData = z.infer<ReturnType<typeof alarmSettingsSchema>>;
