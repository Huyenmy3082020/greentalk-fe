import { z } from "zod";

import type { TFunction } from "i18next";

const BasePointFields = (t: TFunction) => ({
  pointName: z
    .string()
    .min(1, { error: t("validation.pointNameRequired", { ns: "point-info-edit" }) }),
  pointStatus: z.enum(["0", "1"]),
});

const BaseDeviceFields = {
  deviceMakerName: z.string(),
  deviceProductName: z.string(),
  deviceDataId: z.string(),
  pointType: z.string(),
};

const DeviceWithUnitFields = {
  ...BaseDeviceFields,
  unitName: z.string(),
  deviceIntegerNumber: z.coerce.number(),
  deviceDecimalNumber: z.coerce.number(),
};

const Device2Schema = (t: TFunction) =>
  z.object({
    pointStatusType: z.literal("0"),
    deviceId: z.literal("2"),
    ...BasePointFields(t),
    ...DeviceWithUnitFields,
  });

const Device3Schema = (t: TFunction) =>
  z.object({
    pointStatusType: z.literal("0"),
    deviceId: z.literal("3"),
    ...BasePointFields(t),
    ...BaseDeviceFields,
  });

const Device4Schema = (t: TFunction) =>
  z.object({
    pointStatusType: z.literal("0"),
    deviceId: z.literal("4"),
    ...BasePointFields(t),
    ...BaseDeviceFields,
  });

const Device5Schema = (t: TFunction) =>
  z.object({
    pointStatusType: z.literal("0"),
    deviceId: z.literal("5"),
    ...BasePointFields(t),
    ...DeviceWithUnitFields,
  });

export const PointStatusType0Schema = (t: TFunction) =>
  z.discriminatedUnion("deviceId", [
    Device2Schema(t),
    Device3Schema(t),
    Device4Schema(t),
    Device5Schema(t),
  ]);

const PointStatusType1BaseFields = (t: TFunction) => ({
  pointStatusType: z.literal("1"),
  ...BasePointFields(t),

  dataTypeNumber: z.string(),
  pointTypeSel: z.string(),
  softUnit: z.string(),
  softIntegerNumber: z.number().int(),
  softDecimalNumber: z.number().int(),
  functionType: z.string(),
  calcOrder: z.number().int(),
  calcInterval: z.string(),
});

const DataTypeFixedSchema = (t: TFunction) =>
  z.object({
    ...PointStatusType1BaseFields(t),
    dataTypeNumber: z.union([z.literal("10000"), z.literal("10010")]),

    calcPoint0: z.string(),
    calcPoint1: z.string(),
  });

const CalcItemSchema = z.object({
  pointId: z.string(),
  sign: z.enum(["1", "-1"]),
  coefficient: z.coerce.number(),
});

const DataTypeDynamicSchema = (t: TFunction) =>
  z.object({
    ...PointStatusType1BaseFields(t),
    dataTypeNumber: z
      .string()
      .refine((v) => v !== "10000" && v !== "10010", { message: "Unsupported dataTypeNumber" }),

    calcPoints: z.array(CalcItemSchema).min(1),
  });

export const PointStatusType1Schema = (t: TFunction) =>
  z.discriminatedUnion("dataTypeNumber", [DataTypeFixedSchema(t), DataTypeDynamicSchema(t)]);

export const pointInfoEditSchema = (t: TFunction) =>
  z.discriminatedUnion("pointStatusType", [PointStatusType0Schema(t), PointStatusType1Schema(t)]);

export type PointInfoEditFormData = z.infer<ReturnType<typeof pointInfoEditSchema>>;
