import z from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif"];

export const imageItemSchema = (imageKey: string, urlKey: string, t: TFunction) =>
  z.object({
    [imageKey]: z
      .instanceof(File)
      .refine((file) => ALLOWED_TYPES.includes(file.type), {
        message: t("templateEdit.validation.fileError"),
      })
      .optional(),

    [urlKey]: z.string().optional(),
    deleted: z.boolean().default(false),
  });
export type ImageTemplateFieldKeys =
  | "normal"
  | "minorWarning"
  | "majorWarning"
  | "minorAlarm"
  | "majorAlarm"
  | "secession"
  | "lock"
  | "error"
  | "start"
  | "on"
  | "off";

export type ImageKeyTemplateEdit<T extends ImageTemplateFieldKeys> = `${T}Image`;
export type UrlKeyTemplateEdit<T extends ImageTemplateFieldKeys> = `${T}Url`;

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
        .number()
        .min(1, {
          message: t("templateEdit.validation.imageLength"),
        })
        .optional(),

      imageHeight: z.coerce
        .number()
        .min(1, {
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
      const validateSize = (value: number | undefined, path: "imageWidth" | "imageHeight") => {
        if (!value) {
          ctx.addIssue({
            code: "custom",
            path: [path],
            message: t("templateEdit.validation.imageLength"),
          });
        } else if (value < 1) {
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

export interface ConvertImageFieldParams<T extends ImageTemplateFieldKeys> {
  value?: {
    deleted?: boolean;
  } & Partial<Record<`${T}Image`, File>> &
    Partial<Record<`${T}Url`, string>>;

  imageKey: `${T}Image`;
  urlKey: `${T}Url`;
}
