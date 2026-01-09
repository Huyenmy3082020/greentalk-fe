import { z } from "zod";

const BasePointFields = {
  pointName: z.string().min(1, { error: "ポイント名称は必須です。" }),
  pointStatus: z.enum(["0", "1"]),
};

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

const Device2Schema = z.object({
  pointStatusType: z.literal("0"),
  deviceId: z.literal("2"),
  ...BasePointFields,
  ...DeviceWithUnitFields,
});

const Device3Schema = z.object({
  pointStatusType: z.literal("0"),
  deviceId: z.literal("3"),
  ...BasePointFields,
  ...BaseDeviceFields,
});

const Device4Schema = z.object({
  pointStatusType: z.literal("0"),
  deviceId: z.literal("4"),
  ...BasePointFields,
  ...BaseDeviceFields,
});

const Device5Schema = z.object({
  pointStatusType: z.literal("0"),
  deviceId: z.literal("5"),
  ...BasePointFields,
  ...DeviceWithUnitFields,
});

export const PointStatusType0Schema = z.discriminatedUnion("deviceId", [
  Device2Schema,
  Device3Schema,
  Device4Schema,
  Device5Schema,
]);

const PointStatusType1BaseFields = {
  pointStatusType: z.literal("1"),
  ...BasePointFields,

  dataTypeNumber: z.string(),
  pointTypeSel: z.string(),
  softUnit: z.string(),
  softIntegerNumber: z.number().int(),
  softDecimalNumber: z.number().int(),
  functionType: z.string(),
  calcOrder: z.number().int(),
  calcInterval: z.string(),
};

const DataTypeFixedSchema = z.object({
  ...PointStatusType1BaseFields,
  dataTypeNumber: z.union([z.literal("10000"), z.literal("10010")]),

  calcPoint0: z.string(),
  calcPoint1: z.string(),
});

const CalcItemSchema = z.object({
  pointId: z.string(),
  sign: z.enum(["1", "-1"]),
  coefficient: z.coerce.number(),
});

const DataTypeDynamicSchema = z.object({
  ...PointStatusType1BaseFields,
  dataTypeNumber: z
    .string()
    .refine((v) => v !== "10000" && v !== "10010", { message: "Unsupported dataTypeNumber" }),

  calcPoints: z.array(CalcItemSchema).min(1),
});

export const PointStatusType1Schema = z.discriminatedUnion("dataTypeNumber", [
  DataTypeFixedSchema,
  DataTypeDynamicSchema,
]);

export const pointInfoEditSchema = () =>
  z.discriminatedUnion("pointStatusType", [PointStatusType0Schema, PointStatusType1Schema]);

export type PointInfoEditFormData = z.infer<ReturnType<typeof pointInfoEditSchema>>;
