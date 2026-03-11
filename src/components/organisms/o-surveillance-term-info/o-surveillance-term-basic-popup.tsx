import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import z from "zod";

import type { TFunction } from "i18next";

import { ADialog } from "@/components/atoms/a-dialog";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { useI18nForm } from "@/hooks";

interface Props {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}
const surveillanceTermBasicSchema = (t: TFunction) =>
  z.object({
    name: z.string().max(30, {
      error: t("Tối đa 30 ký tự"),
    }),
  });

type SurveillanceTermBasicFormData = z.infer<ReturnType<typeof surveillanceTermBasicSchema>>;

export const OSurveillanceTermBasicPopup = ({ open, onOpenChange }: Props) => {
  const navigate = useNavigate();

  const { t } = useTranslation("surveillance-term");
  const form = useI18nForm<SurveillanceTermBasicFormData>({
    schema: surveillanceTermBasicSchema(t),
    defaultValues: {},
  });

  const onSubmit = (data: SurveillanceTermBasicFormData) => {
    console.log("data", data);
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleConfirm = () => {};

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} id="surveillance-term-basic-popup">
      <ADialog
        open={open}
        disableOutsideClick
        onOpenChange={onOpenChange}
        title="上下限監視登録基本情報"
        confirmText="設定"
        onCancel={handleBack}
        onConfirm={handleConfirm}
        confirmButtonProps={{
          form: "surveillance-term-basic-popup",
          type: "submit",
        }}
      >
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid}>
              <AInput
                {...field}
                label="監視名称"
                placeholder="監視名称"
                id={field.name}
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
