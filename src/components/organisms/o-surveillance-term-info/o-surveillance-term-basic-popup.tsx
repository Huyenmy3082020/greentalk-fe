import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import {
  surveillanceTermBasicSchema,
  type SurveillanceTermBasicFormData,
} from "./o-surveillance-term-basic-schema";

import { ADialog } from "@/components/atoms/a-dialog";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { useI18nForm } from "@/hooks";
import { cn } from "@/lib/utils";

// ========================================================
// Constants (tương đương cycleList / maskList trong legacy)
// ========================================================

/** Chu kỳ cố định: 30 phút hoặc 60 phút (giây) */
const CYCLE_OPTIONS = [
  { value: "1800", label: "30分" },
  { value: "3600", label: "60分" },
];

/** Loại giám sát Schedule/Cycle */
const SCHEDULE_CYCLE_OPTIONS = [
  { value: "0", label: "サイクル" },
  { value: "1", label: "スケジュール" },
];

/** Loại giám sát của Point — xác định field nào hiển thị */
export type SurveillancePointType =
  | "demand" // Pi point → hiện cycle/mask/unit/ai/average
  | "scheduleCycle" // Do/Ao point → hiện scheduleCycleType
  | "limit"; // Ai point → chỉ có tên

export interface UnitOption {
  value: string;
  label: string;
}

export interface AiPointOption {
  value: string;
  label: string;
}

export interface AverageCalculationOption {
  value: string;
  label: string;
}

interface Props {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;

  /** Loại giám sát, quyết định field nào hiển thị */
  surveillancePointType: SurveillancePointType;

  /**
   * Đã có periodGroupId chưa (đã đăng ký kỳ ít nhất 1 lần).
   * true → lock scheduleCycleType và cycle.
   */
  isLocked?: boolean;

  /** Tiêu đề modal theo loại giám sát */
  title?: string;

  // --- Option lists (lấy từ API, chỉ dùng khi demand) ---
  unitOptions?: UnitOption[];
  aiPointOptions?: AiPointOption[];
  averageCalculationOptions?: AverageCalculationOption[];
  defaultUnitId?: string;

  onSubmit?: (data: SurveillanceTermBasicFormData) => void;
  /** Gọi khi cancel và chưa có tên → navigate(-1) */
  onBack?: () => void;
}

// ========================================================
// Component
// ========================================================

export const OSurveillanceTermBasicPopup = ({
  open,
  onOpenChange,
  isLocked = false,
  title,
  unitOptions = [],
  aiPointOptions = [],
  averageCalculationOptions = [],
  defaultUnitId,
  onSubmit,
  onBack,
}: Props) => {
  const navigate = useNavigate();
  const { t } = useTranslation("surveillance-term");

  /**
   * Mask options phụ thuộc vào cycle đang chọn.
   * cycle (giây) → mask tối đa = cycle/60 phút → options: 0, 1, ..., cycle/60
   */
  const getMaskOptions = (cycleSeconds: string) => {
    const maxMinutes = Number(cycleSeconds) / 60;
    return Array.from({ length: maxMinutes + 1 }, (_, i) => ({
      value: String(i * 60),
      label: `${i}分`,
    }));
  };

  const form = useI18nForm<SurveillanceTermBasicFormData>({
    schema: surveillanceTermBasicSchema(t),
    defaultValues: {
      regSurName: "",
      regScheduleCycleType: "0",
      regCycle: "1800",
      regMask: "0",
      regDemandUnit: defaultUnitId ?? "",
      regUseAi: "",
      regAverageCalculation: "",
    },
  });

  const cycleValue = form.watch("regCycle") ?? "1800";
  const maskOptions = getMaskOptions(cycleValue);

  const handleSubmit = (data: SurveillanceTermBasicFormData) => {
    onSubmit?.(data);
  };

  const handleCancel = () => {
    const surName = form.getValues("regSurName");
    if (!surName) {
      // Chưa nhập tên lần nào → back về màn trước (SurveillanceInfoDetail)
      onBack?.();
      navigate(-1);
    } else {
      onOpenChange?.(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} id="surveillance-term-basic-popup">
      <ADialog
        open={open}
        disableOutsideClick
        onOpenChange={onOpenChange}
        title={title}
        onCancel={handleCancel}
        confirmButtonProps={{
          form: "surveillance-term-basic-popup",
          type: "submit",
        }}
        className={cn("w-[80vw] sm:max-w-[789px]")}
      >
        {/* ── 監視名称 (tất cả loại) ── */}
        <Controller
          name="regSurName"
          control={form.control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <AInput
                {...field}
                label={t("field.surName")}
                placeholder={t("field.surName")}
                id={field.name}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />

        {/* ── 監視種別: Schedule / Cycle (chỉ scheduleCycle type) ── */}
        <Controller
          name="regScheduleCycleType"
          control={form.control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <ASelect
                {...field}
                clearable
                label={t("field.scheduleCycleType")}
                placeholder={t("field.scheduleCycleType")}
                id={field.name}
                disabled={isLocked}
                options={SCHEDULE_CYCLE_OPTIONS}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />

        {/* ── Demand fields (chỉ demand type) ── */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 ">
          {/* サイクル */}
          <Controller
            name="regCycle"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  {...field}
                  label={t("field.cycle")}
                  placeholder={t("field.cycle")}
                  id={field.name}
                  disabled={isLocked}
                  options={CYCLE_OPTIONS}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />

          {/* マスク時間 — options thay đổi theo cycle */}
          <Controller
            name="regMask"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  {...field}
                  label={t("field.mask")}
                  placeholder={t("field.mask")}
                  id={field.name}
                  options={maskOptions}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />

          {/* デマンド用単位 */}
          <Controller
            name="regDemandUnit"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  {...field}
                  label={t("field.demandUnit")}
                  placeholder={t("field.demandUnit")}
                  id={field.name}
                  options={unitOptions}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
        </div>

        {/* 瞬時電力ポイント (Ai) */}
        <Controller
          name="regUseAi"
          control={form.control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <ASelect
                {...field}
                label={t("field.useAi")}
                placeholder={t("field.useAi")}
                id={field.name}
                options={aiPointOptions}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />

        {/* 予測平均計算設定 */}
        <Controller
          name="regAverageCalculation"
          control={form.control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <ASelect
                {...field}
                label={t("field.averageCalculation")}
                placeholder={t("field.averageCalculation")}
                id={field.name}
                options={averageCalculationOptions}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />
      </ADialog>
    </form>
  );
};
