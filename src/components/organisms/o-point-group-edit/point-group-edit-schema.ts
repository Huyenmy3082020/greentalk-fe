import { z } from "zod";

import type { TFunction } from "i18next";

import { GroupTypeValue } from "@/types";

/**
 * Base fields common point group
 */
const prohibitedRegex = /[<>;"']/;
const POINT_GROUP_NS = "point-group";

const BasePointGroupFields = (t: TFunction) => ({
  groupName: z
    .string()
    .min(1, {
      error: t("validation.groupNameRequired", { ns: POINT_GROUP_NS }),
    })
    .max(20, {
      error: t("validation.groupNameMaxLength", { ns: POINT_GROUP_NS }),
    })
    .refine((v) => !v.includes("\n"), {
      error: t("validation.groupNameNoNewLine", { ns: POINT_GROUP_NS }),
    })
    .refine((v) => !prohibitedRegex.test(v), {
      error: t("validation.groupNameProhibition", { ns: POINT_GROUP_NS }),
    }),

  groupDescription: z
    .string()
    .max(50, {
      error: t("validation.groupDescriptionMaxLength", { ns: POINT_GROUP_NS }),
    })
    .refine((v) => v.split("\n").length <= 10, {
      error: t("validation.groupDescriptionLineOver", { ns: POINT_GROUP_NS }),
    })
    .refine((v) => !prohibitedRegex.test(v), {
      error: t("validation.groupDescriptionProhibition", { ns: POINT_GROUP_NS }),
    })
    .default(""),
});

/**
 * メイングループ schema
 *
 */
const MainGroupSchema = (t: TFunction) =>
  z.object({
    groupType: z.literal(GroupTypeValue.MAIN),
    ...BasePointGroupFields(t),

    mainGroupId: z.string().min(1, {
      error: t("validation.mainGroupRequired", { ns: POINT_GROUP_NS }),
    }),

    parentGroupId: z.string().min(1, {
      error: t("validation.parentGroupRequired", { ns: POINT_GROUP_NS }),
    }),
  });

/**
 * サブグループ schema
 * - require parent
 */
const SubGroupSchema = (t: TFunction) =>
  z.object({
    groupType: z.literal(GroupTypeValue.SUB),
    ...BasePointGroupFields(t),

    mainGroupId: z.string().min(1, {
      error: t("validation.mainGroupRequired", { ns: POINT_GROUP_NS }),
    }),

    parentGroupId: z.string().min(1, {
      error: t("validation.parentGroupRequired", { ns: POINT_GROUP_NS }),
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
