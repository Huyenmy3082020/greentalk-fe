import z from "zod";

import type { TFunction } from "i18next";

import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";

export const surveillanceTermBasicSchema = (t: TFunction) =>
  z.object({
    /**
     * Tên giám sát (監視名称)
     * - Bắt buộc
     * - Tối đa 30 ký tự
     * - Không chứa ký tự cấm
     */
    regSurName: z
      .string()
      .min(1, { message: t("validation.required", { field: t("field.surName") }) })
      .max(30, { message: t("validation.maxLength", { max: 30 }) })
      .regex(PROHIBITED_CHARS_REGEX, {
        message: t("validation.prohibitChar"),
      }),

    /**
     * Loại Schedule/Cycle (監視種別)
     * Chỉ hiển thị với scheduleCycle type.
     * Bị lock (disabled) sau khi đã có periodGroupId.
     */
    regScheduleCycleType: z.string().optional(),

    /**
     * Chu kỳ giám sát (サイクル) — giây
     * Chỉ hiển thị với demand type.
     * Bị lock sau khi đã có periodGroupId.
     * Giá trị: "1800" | "3600"
     */
    regCycle: z.string().optional(),

    /**
     * Thời gian mask (マスク時間) — giây
     * Chỉ hiển thị với demand type.
     * Phụ thuộc vào regCycle: options = 0..cycle/60 phút.
     * Giá trị: bội số của 60, từ 0 đến cycle (giây).
     */
    regMask: z.string().optional(),

    /**
     * Đơn vị Demand (デマンド用単位)
     * Chỉ hiển thị với demand type.
     * Bắt buộc khi là demand.
     * Default: lấy từ config server (defaultUnitIdPi).
     */
    regDemandUnit: z.string().optional(),

    /**
     * Điểm Ai - Điện năng tức thời (瞬時電力ポイント)
     * Chỉ hiển thị với demand type.
     * Không bắt buộc (list có thêm option rỗng ở đầu).
     */
    regUseAi: z.string().optional(),

    /**
     * Cấu hình tính trung bình dự báo (予測平均計算設定)
     * Chỉ hiển thị với demand type.
     * Không bắt buộc.
     */
    regAverageCalculation: z.string().optional(),
  });

export type SurveillanceTermBasicFormData = z.infer<ReturnType<typeof surveillanceTermBasicSchema>>;
