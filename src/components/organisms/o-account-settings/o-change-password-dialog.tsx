"use client";

import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as z from "zod";

import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ButtonText, Subtitle1 } from "@/components/atoms/a-typography";
import { MInputPassword } from "@/components/molecules/m-input-password";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { useI18nForm } from "@/hooks";
import { encryptKey } from "@/lib/helpers/encrypt-helper";
import { cn } from "@/lib/utils";
import { useChangePassword } from "@/services/hooks/use-change-password";

interface ChangePasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const changePasswordSchema = (t: TFunction) =>
  z
    .object({
      currentPassword: z
        .string({ error: t("changePassword.validation.required") })
        .min(1, { error: t("changePassword.validation.required") }),
      newPassword: z
        .string({ error: t("changePassword.validation.required") })
        .min(1, { error: t("changePassword.validation.required") }),
      confirmNewPassword: z
        .string({ error: t("changePassword.validation.required") })
        .min(1, { error: t("changePassword.validation.required") }),
    })
    .refine((values) => values.newPassword === values.confirmNewPassword, {
      path: ["confirmNewPassword"],
      message: t("changePassword.validation.passwordMismatch"),
    });

type ChangePasswordFormData = z.infer<ReturnType<typeof changePasswordSchema>>;

export const OChangePasswordDialog = ({ open, onOpenChange }: ChangePasswordDialogProps) => {
  const { t } = useTranslation("account");
  const changePasswordMutation = useChangePassword();

  const form = useI18nForm<ChangePasswordFormData>({
    schema: changePasswordSchema(t),
    mode: "onChange",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
    shouldFocusError: true,
  });

  const onSubmit = async (data: ChangePasswordFormData) => {
    try {
      const encryptedCurrentPassword = await encryptKey(data.currentPassword);
      const encryptedNewPassword = await encryptKey(data.newPassword);

      await changePasswordMutation.mutateAsync(
        {
          currentPassword: encryptedCurrentPassword,
          newPassword: encryptedNewPassword,
        },
        {
          onSuccess: () => {
            form.reset();
            onOpenChange(false);
          },
        },
      );
    } catch (error) {
      console.error("Error updating password:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl rounded-2xl p-6 gap-6" showCloseButton={false}>
        <div className="flex flex-col gap-4">
          <Subtitle1 className="text-slate-900">{t("changePassword.title")}</Subtitle1>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FieldGroup>
              <Controller
                name="currentPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-1">
                    <MInputPassword
                      {...field}
                      value={field.value}
                      onChange={field.onChange}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      label={t("changePassword.fields.currentPassword")}
                      variant="xl"
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="newPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-1">
                    <MInputPassword
                      {...field}
                      value={field.value}
                      onChange={field.onChange}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      label={t("changePassword.fields.newPassword")}
                      variant="xl"
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="confirmNewPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-1">
                    <MInputPassword
                      {...field}
                      value={field.value}
                      onChange={field.onChange}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      label={t("changePassword.fields.confirmNewPassword")}
                      variant="xl"
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </FieldGroup>

            <div className="flex justify-end gap-4 pt-2">
              <AButton
                type="button"
                variant="outline"
                className="min-w-40 h-10 border-gray-400 text-gray-400 hover:bg-transparent hover:text-gray-500"
                onClick={() => {
                  form.reset();
                  onOpenChange(false);
                }}
              >
                <ButtonText className="text-current">
                  {t("changePassword.buttons.cancel")}
                </ButtonText>
              </AButton>

              <AButton
                type="submit"
                className={cn(
                  "min-w-40 h-10 text-white transition-colors",
                  form.formState.isValid
                    ? "bg-primary hover:bg-primary/90"
                    : "bg-gray-400 hover:bg-gray-400/90",
                )}
                loading={changePasswordMutation.isPending}
                disabled={!form.formState.isValid || changePasswordMutation.isPending}
              >
                <ButtonText className="text-white">{t("changePassword.buttons.set")}</ButtonText>
              </AButton>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};
