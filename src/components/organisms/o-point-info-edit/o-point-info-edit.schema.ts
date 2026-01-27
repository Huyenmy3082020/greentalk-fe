import { z } from "zod";

import type { TFunction } from "i18next";

import { zNumberFromInput } from "@/lib/helpers";
import { PointInfoStatus } from "@/types";

const calcItemSchema = (t: TFunction) =>
  z.object({
    pointId: z.string().nullable(),
    sign: z.enum(["1", "-1"]),
    pointName: z.string().optional(),
    coefficient: zNumberFromInput({
      requiredMessage: t("validation.integerNumberRequired"),
      typeMessage: t("validation.coefficientInteger"),
      intMessage: t("validation.coefficientInteger"),
      min: 0,
      minMessage: t("validation.coefficientMin"),
    }),
  });

export const basePointFields = (t: TFunction) =>
  z.object({
    pointId: z.coerce.number().optional(),
    pointName: z
      .string()
      .min(1, { error: t("validation.pointNameRequired") })
      .max(20, { error: t("validation.pointNameMaxLength") }),
    pointStatus: z.coerce.number(),
    pointType: z.coerce.number(),
    pointTypeName: z.string().optional(),
    unitName: z.string().nullable(),
    unitId: z.coerce.number().nullable(),
    deviceTypeName: z.string().optional(),
    calcPriority: z.string().optional(),
  });

export const pointStatusType0Schema = (t: TFunction) =>
  basePointFields(t).extend({
    pointStatusType: z.literal(PointInfoStatus.DEVICE),
    deviceId: z.coerce.number(),
    deviceName: z.string().optional(),
    deviceInfoId: z.coerce.number(),
    deviceMakerName: z.string(),
    deviceProductName: z.string(),
    deviceDataId: z.coerce.number().optional(),
    deviceDataName: z.string().optional(),
    pointTypeName: z.string(), // Tên hiển thị từ API (ví dụ: "Ai", "Di1", "Ai/Pi")
    pointsTypeBits: z.string().optional(), // Chuỗi 12 bit được build (ví dụ: "000000100001")
    pointSignificantDigits: z.string().nullable(),
    deviceIntegerNumber: zNumberFromInput({
      requiredMessage: t("validation.integerNumberRequired"),
      typeMessage: t("validation.integerNumberInteger"),
      intMessage: t("validation.integerNumberInteger"),
      min: 1,
      max: 9,
      minMessage: t("validation.integerNumberMin"),
      maxMessage: t("validation.integerNumberMax"),
    }),
    deviceDecimalNumber: zNumberFromInput({
      requiredMessage: t("validation.integerNumberRequired"),
      typeMessage: t("validation.integerNumberInteger"),
      intMessage: t("validation.integerNumberInteger"),
      min: 0,
      max: 9,
      minMessage: t("validation.integerNumberMin"),
      maxMessage: t("validation.integerNumberMax"),
    }),
  });

export const pointStatusType1Schema = (t: TFunction) =>
  basePointFields(t).extend({
    pointStatusType: z.literal(PointInfoStatus.SOFT),
    dataTypeNumber: z.coerce.number(),
    dataTypeName: z.string().optional(),
    softIntegerNumber: zNumberFromInput({
      requiredMessage: t("validation.integerNumberRequired"),
      typeMessage: t("validation.integerNumberInteger"),
      intMessage: t("validation.integerNumberInteger"),
      min: 1,
      max: 9,
      minMessage: t("validation.integerNumberMin"),
      maxMessage: t("validation.integerNumberMax"),
    }),
    softDecimalNumber: zNumberFromInput({
      requiredMessage: t("validation.integerNumberRequired"),
      typeMessage: t("validation.integerNumberInteger"),
      intMessage: t("validation.integerNumberInteger"),
      min: 0,
      max: 9,
      minMessage: t("validation.integerNumberMin"),
      maxMessage: t("validation.integerNumberMax"),
    }),
    functionType: z.coerce.number().nullable(),
    calcOrder: z.coerce
      .number({ error: t("validation.calcOrderRequired") })
      .int({ message: t("validation.calcOrderInteger") })
      .min(1, { message: t("validation.calcOrderMin") })
      .max(999999, { message: t("validation.calcOrderMax") }),
    calcInterval: z.coerce.number().int(),
    startingMinute: z.coerce.string().optional(),
    startingSecond: z.coerce.string().optional(),
    calcPoint: z.array(z.string()).default([]),
    sign: z.array(z.enum(["1", "-1"])).default([]),
    coefficient: z
      .array(
        zNumberFromInput({
          requiredMessage: t("validation.integerNumberRequired"),
          typeMessage: t("validation.coefficientInteger"),
          intMessage: t("validation.coefficientInteger"),
          min: 0,
          minMessage: t("validation.coefficientMin"),
        }),
      )
      .default([]),
    calcPoints: z.array(calcItemSchema(t)).default([]),
    functionVariables: z
      .array(
        z.object({
          functionVariableValue: z.coerce.number().int(),
        }),
      )
      .default([]),
    functionVariableCount: z.coerce.number().int(),
    functionVariableNumber: z.coerce.number().int(),
    samplingFlag: z.string().optional(),
  });

export const pointStatusType2Schema = (t: TFunction) =>
  basePointFields(t).extend({
    pointStatusType: z.literal(PointInfoStatus.PLC),
  });

export const pointStatusType3Schema = (t: TFunction) =>
  basePointFields(t).extend({
    pointStatusType: z.literal(PointInfoStatus.IEEE),
  });

export const pointInfoEditSchema = (t: TFunction) =>
  z.discriminatedUnion("pointStatusType", [
    pointStatusType0Schema(t),
    pointStatusType1Schema(t),
    pointStatusType2Schema(t),
    pointStatusType3Schema(t),
  ]);
