import z from "zod";

export const CyclePatternItemSchema = z.object({
  order: z.number().int().positive(),
  time: z.number().positive().or(z.literal(-1)), // -1 = chưa set
  isChecked: z.boolean().default(false),
});

export const CyclePatternEditSchema = () =>
  z.object({
    cyclePatternId: z.number().int().optional(), // >= 0 = update mode
    cyclePatternName: z
      .string()
      .min(1, "Tên không được để trống")
      .max(20, "Tên không được quá 20 ký tự")
      .refine((val) => val.trim().length > 0, "Tên không được chỉ có khoảng trắng"),
    // .refine((val) => checkProhibitionCharacter(val), "Tên chứa ký tự không hợp lệ"),
    note: z
      .string()
      .max(50, "Ghi chú không được quá 50 ký tự")
      // .refine((val) => checkProhibitionCharacter(val), "Ghi chú chứa ký tự không hợp lệ")
      .refine((val) => val.split("\n").length <= 10, "Ghi chú không được quá 10 dòng")
      .optional(),
    cyclePatternInfoList: z
      .array(CyclePatternItemSchema)
      .min(1, "Phải có ít nhất 1 cycle pattern")
      .refine((items) => {
        return items.every((item) => item.time !== -1);
      }, "Tất cả các cycle phải có thời gian"),
    // .refine((items) => {
    //   const totalTime = items.reduce((sum, item) => sum + (item.time === -1 ? 0 : item.time), 0);
    //   return checkTotalTime(totalTime);
    // }, "Tổng thời gian không hợp lệ"),
  });

export type CyclePatternEditForm = z.infer<ReturnType<typeof CyclePatternEditSchema>>;
export type CyclePatternEditItem = z.infer<typeof CyclePatternItemSchema>;
