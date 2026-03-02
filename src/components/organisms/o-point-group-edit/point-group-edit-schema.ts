import { z } from "zod";

import type { TFunction } from "i18next";

/**
 * Base fields common point group
 */
const prohibitedRegex = /[<>;"']/;

const BasePointGroupFields = (t: TFunction) => ({
  groupName: z
    .string()
    .min(1, {
      error: t("validation.groupNameRequired", { ns: "point-group" }),
    })
    .max(20, {
      error: t("validation.groupNameMaxLength", { ns: "point-group" }),
    })
    .refine((v) => !v.includes("\n"), {
      error: t("validation.groupNameNoNewLine", { ns: "point-group" }),
    })
    .refine((v) => !prohibitedRegex.test(v), {
      error: t("validation.groupNameProhibition", { ns: "point-group" }),
    }),

  groupDescription: z
    .string()
    .max(50, {
      error: t("validation.groupDescriptionMaxLength", { ns: "point-group" }),
    })
    .refine((v) => v.split("\n").length <= 10, {
      error: t("validation.groupDescriptionLineOver", { ns: "point-group" }),
    })
    .refine((v) => !prohibitedRegex.test(v), {
      error: t("validation.groupDescriptionProhibition", { ns: "point-group" }),
    })
    .default(""),
});

/**
 * メイングループ schema
 *
 */
const MainGroupSchema = (t: TFunction) =>
  z.object({
    groupType: z.literal("main"),
    ...BasePointGroupFields(t),

    mainGroupId: z.union([z.undefined(), z.literal("")]).optional(),
    parentGroupId: z.union([z.undefined(), z.literal("")]).optional(),
  });

/**
 * サブグループ schema
 * - require parent
 */
const SubGroupSchema = (t: TFunction) =>
  z.object({
    groupType: z.literal("sub"),
    ...BasePointGroupFields(t),

    mainGroupId: z.string().min(1, {
      error: t("validation.mainGroupRequired", { ns: "point-group" }),
    }),

    parentGroupId: z.string().min(1, {
      error: t("validation.parentGroupRequired", { ns: "point-group" }),
    }),
  });

/**
 * Root schema
 * discriminated by groupType
 */
export const pointGroupSchema = (t: TFunction) =>
  z.discriminatedUnion("groupType", [MainGroupSchema(t), SubGroupSchema(t)]);

/**
 * Form data type
 */
export type PointGroupFormData = z.infer<ReturnType<typeof pointGroupSchema>>;
