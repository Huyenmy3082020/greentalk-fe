import { z } from "zod";

import type { TFunction } from "i18next";

const basePointFields = (t: TFunction) => ({
  pointName: z
    .string()
    .min(1, { error: t("validation.pointNameRequired") })
    .max(20, { error: t("validation.pointNameMaxLength") }),
  pointState: z.enum(["0", "1"]),
});

export const pointStatusType0Schema = (t: TFunction) => {
  return z.object({
    pointStatusType: z.literal("0"),
    deviceId: z.coerce.number(),
    deviceInfoId: z.coerce.number(),
    unitName: z.string(),
    deviceIntegerNumber: z.coerce.number(),
    deviceDecimalNumber: z.coerce.number(),
    pointSignificantDigits: z.string().nullable(),
    deviceMakerName: z.string(),
    deviceProductName: z.string(),
    deviceDataId: z.coerce.number(),
    pointType: z.string(),
    ...basePointFields(t),
  });
};

const pointStatusType1BaseFields = (t: TFunction) => ({
  pointStatusType: z.literal("1"),
  dataTypeNumber: z.coerce.number(),
  pointType: z.coerce.number(),
  unitName: z.string(),
  unitId: z.coerce.number(),
  softIntegerNumber: z.number().int(),
  softDecimalNumber: z.number().int(),
  functionType: z.string(),
  calcOrder: z.number().int(),
  calcInterval: z.string(),
  ...basePointFields(t),
});

const dataTypeFixedSchema = (t: TFunction) =>
  z.object({
    ...pointStatusType1BaseFields(t),
    dataTypeNumber: z.union([z.literal("10000"), z.literal("10010")]),

    calcPoint0: z.string(),
    calcPoint1: z.string(),
  });

const calcItemSchema = z.object({
  pointId: z.string(),
  sign: z.enum(["1", "-1"]),
  coefficient: z.coerce.number(),
});

const dataTypeDynamicSchema = (t: TFunction) =>
  z.object({
    ...pointStatusType1BaseFields(t),
    dataTypeNumber: z
      .string()
      .refine((v) => v !== "10000" && v !== "10010", { message: "Unsupported dataTypeNumber" }),

    calcPoints: z.array(calcItemSchema).min(1),
  });

export const pointStatusType1Schema = (t: TFunction) =>
  z.discriminatedUnion("dataTypeNumber", [dataTypeFixedSchema(t), dataTypeDynamicSchema(t)]);

export const pointInfoEditSchema = (t: TFunction) =>
  z.discriminatedUnion("pointStatusType", [pointStatusType0Schema(t), pointStatusType1Schema(t)]);

export type PointInfoEditFormData = z.infer<ReturnType<typeof pointInfoEditSchema>>;
