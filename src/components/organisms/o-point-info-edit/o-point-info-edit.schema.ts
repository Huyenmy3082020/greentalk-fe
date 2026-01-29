import { z } from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";
import { zNumberFromInput } from "@/lib/helpers";
import { PointInfoStatus } from "@/types";

const calcItemSchema = (t: TFunction) =>
  z.object({
    pointId: z.number().nullable(),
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
      .max(20, { error: t("validation.pointNameMaxLength") })
      .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
        message: t("validation.nameInvalidChars"),
      }),

    pointStatus: z.coerce.number(),
    pointType: z.coerce.number(),
    pointTypeName: z.string().optional(),
    unitName: z.string().nullable(),
    unitId: z.coerce.number().nullable(),
    deviceTypeName: z.string().optional(),
    calcPriority: z.string().optional(),
    updateDate: z.number().optional(),
  });

export const pointStatusType0Schema = (t: TFunction) =>
  basePointFields(t).extend({
    pointStatusType: z.literal(PointInfoStatus.DEVICE),
    deviceId: z.coerce.number(),
    deviceName: z.string().optional(),
    deviceInfoId: z.coerce.number(),
    deviceMakerName: z.string(),
    deviceProductName: z.string(),
    deviceModelNumber: z.string(),
    deviceDataId: z.coerce.number().optional(),
    deviceDataName: z.string().optional(),
    pointTypeName: z.string(),
    pointsTypeBits: z.string().optional(),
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
      requiredMessage: t("validation.decimalNumberRequired"),
      typeMessage: t("validation.decimalNumberInteger"),
      intMessage: t("validation.decimalNumberInteger"),
      min: 0,
      max: 4,
      minMessage: t("validation.decimalNumberMin"),
      maxMessage: t("validation.decimalNumberMax"),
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
      requiredMessage: t("validation.decimalNumberRequired"),
      typeMessage: t("validation.decimalNumberInteger"),
      intMessage: t("validation.decimalNumberInteger"),
      min: 0,
      max: 4,
      minMessage: t("validation.decimalNumberMin"),
      maxMessage: t("validation.decimalNumberMax"),
    }),
    functionType: z.coerce.number().nullable(),
    functionName: z.string().optional(),
    calcOrder: z.coerce
      .number({ error: t("validation.calcOrderRequired") })
      .int({ message: t("validation.calcOrderInteger") })
      .min(1, { message: t("validation.calcOrderMin") })
      .max(999999, { message: t("validation.calcOrderMax") }),
    calcInterval: z.coerce.number().int(),
    startingMinute: z.coerce.string().optional(),
    startingSecond: z.coerce.string().optional(),
    calcPoints: z.array(calcItemSchema(t)).default([]),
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
