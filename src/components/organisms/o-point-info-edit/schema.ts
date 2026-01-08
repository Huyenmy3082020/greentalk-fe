import { z } from "zod";

import type { TFunction } from "i18next";

// Schema cho mảng các điểm tính toán (Soft Point)
const calcPointSchema = z.object({
  pointId: z.string().min(1, "Vui lòng chọn điểm"),
  sign: z.enum(["1", "-1"]),
  coefficient: z.coerce.number().min(1, { error: "係数は必須です。" }), // Tự động convert string sang number
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const pointInfoEditSchema = (t: TFunction) =>
  z.discriminatedUnion("pointStatusType", [
    // CASE 0: DEVICE POINT
    z
      .object({
        pointStatusType: z.literal("0"),
        pointId: z.string().optional(),
        pointName: z
          .string({
            error: "ポイント名称は必須です。",
          })
          .min(1, {
            error: "ポイント名称は必須です。",
          })
          .max(100),
        pointStatus: z.enum(["0", "1"]),
        updateFlag: z.enum(["0", "1"]),
        calcOrder: z.coerce.number().optional(),
        unitId: z.string().min(1, "Vui lòng chọn đơn vị"),
        unitName: z.string().optional(),
        deviceIntegerNumber: z.coerce.number({ error: "表示設定 整数は必須です。" }).min(0, {
          error: "表示設定 整数は必須です。",
        }),
        deviceDecimalNumber: z.coerce.number({ error: "表示設定 整数は必須です。" }).min(0, {
          error: "表示設定 整数は必須です。",
        }),

        // Đặc thù Device
        deviceId: z.string().min(1, "Vui lòng chọn thiết bị"),
        deviceName: z.string(),
        deviceInfoId: z.string(),
        deviceDataId: z.string().min(1, "Vui lòng chọn dữ liệu thiết bị"),
        pointSignalType: z.string(),

        // Đặc thù Pulse/Scale (Bổ sung từ UI)
        pulseRate: z.coerce.number().optional(),
        pulseMaxValueCheck: z.boolean().optional(),
        pulseMaxValue: z.coerce.number().optional(),
      })
      .refine(
        (data) => {
          // Logic: Nếu check vào pulseMaxValueCheck thì pulseMaxValue bắt buộc phải có giá trị
          if (
            data.pulseMaxValueCheck &&
            (data.pulseMaxValue === undefined || data.pulseMaxValue === null)
          ) {
            return false;
          }
          return true;
        },
        {
          message: "Vui lòng nhập giá trị xung cực đại",
          path: ["pulseMaxValue"],
        },
      ),

    // CASE 1: SOFT POINT (Điểm phần mềm/tính toán)
    z.object({
      pointStatusType: z.literal("1"),
      pointId: z.string().optional(),
      pointName: z
        .string({
          error: "ポイント名称は必須です。",
        })
        .min(1, {
          error: "ポイント名称は必須です。",
        })
        .max(100),
      updateFlag: z.enum(["0", "1"]),
      calcOrder: z.coerce.number().optional(),
      unitId: z.string().min(1, "Vui lòng chọn đơn vị"),
      unitName: z.string().optional(),
      deviceIntegerNumber: z.coerce.number().int().min(0),
      deviceDecimalNumber: z.coerce.number().int().min(0),

      // Đặc thù Soft Point
      dataTypeNumber: z.string(),
      functionType: z.string(),
      functionVariableNumber: z.coerce.number(),
      pointType: z.string(),
      calcInterval: z.string(),
      samplingFlag: z.boolean(),
      startingMinute: z.string().optional(),
      startingSecond: z.string().optional(),
      calcPoints: z.array(calcPointSchema).default([
        {
          pointId: "0",
          sign: "1",
          coefficient: 0,
        },
      ]),
    }),

    // CASE 2 & 3: PLC / IEEE
    z.object({
      pointStatusType: z.enum(["2", "3"]),
      pointId: z.string().optional(),
      pointName: z.string().min(1, "Tên điểm không được để trống").max(100),
      updateFlag: z.enum(["0", "1"]),
      calcOrder: z.coerce.number().optional(),
      unitId: z.string().min(1, "Vui lòng chọn đơn vị"),
      unitName: z.string().optional(),
      deviceIntegerNumber: z.coerce.number().int().min(0),
      deviceDecimalNumber: z.coerce.number().int().min(0),

      // Đặc thù PLC/IEEE
      plcPointType: z.string().optional(),
      eventMessages: z.array(z.string()).optional(),
    }),
  ]);

export type PointInfoEditFormData = z.infer<ReturnType<typeof pointInfoEditSchema>>;
