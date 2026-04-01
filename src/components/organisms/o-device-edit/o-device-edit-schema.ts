import { z } from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";
/**
 * Description: Creates Zod validation schema for Device Edit form
 * @param {TFunction} t - i18n translation function
 * @returns {z.ZodObject} - Zod schema for device edit form
 */
export const createDeviceEditSchema = (t: TFunction) =>
  z.object({
    /** Always-visible fields */
    deviceName: z
      .string()
      .min(1, t("device:form.validation.deviceNameRequired"))
      .max(20, t("device:form.validation.deviceNameMaxLength"))
      .refine(
        (val) => !PROHIBITED_CHARS_REGEX.test(val),
        t("device:form.validation.deviceNameProhibitedChars"),
      )
      .refine((val) => val.trim() !== "", {
        message: t("device:form.validation.deviceNameRequired"),
      })
      .trim(),

    deviceMakerId: z.string().min(1, t("device:form.validation.makerRequired")),

    deviceTypeId: z.string().min(1, t("device:form.validation.deviceTypeRequired")),

    deviceInfoId: z.string().min(1, t("device:form.validation.deviceInfoRequired")),

    serialNumber: z
      .string()
      .max(50, { message: t("device:form.validation.serialNumberMaxLength") })
      .refine(
        (val) => !PROHIBITED_CHARS_REGEX.test(val),
        t("device:form.validation.serialNumberInvalid"),
      )
      .trim(),

    purchaseDate: z.date().optional().nullable(),

    settings: z.record(z.string(), z.string().optional()).optional(),

    ctRating: z.string().optional(),

    deviceParentId: z.string().optional(),

    requestInterval: z.string().optional(),
    startingMinute: z.string().optional(),
    startingSecond: z.string().optional(),
  });

export type DeviceEditFormData = z.infer<ReturnType<typeof createDeviceEditSchema>>;
