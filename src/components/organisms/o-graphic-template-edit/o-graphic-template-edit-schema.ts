import z from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";

export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif"];
export const FIELD_SUFFIX = {
  image: "Image",
  url: "Url",
} as const;

export const imageItemSchema = (imageKey: string, urlKey: string, t: TFunction) =>
  z
    .object({
      [imageKey]: z.instanceof(File).optional(),
      [urlKey]: z.string().optional(),
      deleted: z.boolean().default(false),
    })
    .superRefine((data, ctx) => {
      const file = data[imageKey] as File;

      if (file && !ALLOWED_TYPES.includes(file?.type)) {
        ctx.addIssue({
          path: [],
          code: "custom",
          message: t("templateEdit.validation.fileError"),
        });
      }
    });

export const IMAGE_TEMPLATE_KEYS = [
  "normal",
  "minorWarning",
  "majorWarning",
  "minorAlarm",
  "majorAlarm",
  "secession",
  "lock",
  "error",
  "start",
  "on",
  "off",
] as const;

export type ImageTemplateFieldKeys = (typeof IMAGE_TEMPLATE_KEYS)[number];

export type ImageKeyTemplateEdit<T extends string> = `${T}${typeof FIELD_SUFFIX.image}`;
export type UrlKeyTemplateEdit<T extends string> = `${T}${typeof FIELD_SUFFIX.url}`;

export const templateEditSchema = (t: TFunction) => {
  return z
    .object({
      templateName: z
        .string()
        .min(1, {
          error: t("templateEdit.validation.templateNameRequired"),
        })
        .max(60, {
          error: t("templateEdit.validation.templateNameMaxLength"),
        })
        .refine((v) => !PROHIBITED_CHARS_REGEX.test(v), {
          error: t("templateEdit.validation.templateNameProhibition"),
        }),

      imageSizeMode: z.enum(["0", "1"]),

      imageWidth: z.coerce
        .string()
        .min(1, {
          message: t("templateEdit.validation.imageLength"),
        })
        .max(4, {
          message: t("templateEdit.validation.imageLength"),
        })
        .refine((val) => /^\d+$/.test(val), {
          message: t("templateEdit.validation.imageLength"),
        })
        .optional(),

      imageHeight: z.coerce
        .string()
        .min(1, {
          message: t("templateEdit.validation.imageLength"),
        })
        .max(4, {
          message: t("templateEdit.validation.imageLength"),
        })
        .refine((val) => /^\d+$/.test(val), {
          message: t("templateEdit.validation.imageLength"),
        })
        .optional(),

      normal: imageItemSchema("normalImage", "normalUrl", t),
      minorWarning: imageItemSchema("minorWarningImage", "minorWarningUrl", t),
      majorWarning: imageItemSchema("majorWarningImage", "majorWarningUrl", t),
      minorAlarm: imageItemSchema("minorAlarmImage", "minorAlarmUrl", t),
      majorAlarm: imageItemSchema("majorAlarmImage", "majorAlarmUrl", t),
      secession: imageItemSchema("secessionImage", "secessionUrl", t),
      lock: imageItemSchema("lockImage", "lockUrl", t),
      error: imageItemSchema("errorImage", "errorUrl", t),
      start: imageItemSchema("startImage", "startUrl", t),
      on: imageItemSchema("onImage", "onUrl", t),
      off: imageItemSchema("offImage", "offUrl", t),
    })

    .superRefine((data, ctx) => {
      const validateSize = (value: string | undefined, path: "imageWidth" | "imageHeight") => {
        if (!value) {
          ctx.addIssue({
            code: "custom",
            path: [path],
            message: t("templateEdit.validation.imageLength"),
          });
        } else if (+value < 1) {
          ctx.addIssue({
            code: "custom",
            path: [path],
            message: t("templateEdit.validation.imageLength"),
          });
        }
      };
      // width height validate
      if (data.imageSizeMode === "1") {
        validateSize(data.imageWidth, "imageWidth");
        validateSize(data.imageHeight, "imageHeight");
      }

      const hasNormalImage = Object.entries(data.normal).some(([key, value]) => {
        if (key === "deleted") return false;
        return !!value;
      });

      if (!hasNormalImage) {
        ctx.addIssue({
          code: "custom",
          path: ["normal"],
          message: t("templateEdit.validation.normalImageRequired"),
        });
      }
    });
};
export type TemplateFormValues = z.infer<ReturnType<typeof templateEditSchema>>;
export type TemplateImageField = z.infer<typeof imageItemSchema>;
