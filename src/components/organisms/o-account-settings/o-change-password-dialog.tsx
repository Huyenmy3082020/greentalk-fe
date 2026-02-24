"use client";

import { useEffect } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { changePasswordSchema, type ChangePasswordFormData } from "./o-account-settings-schema";

import type { ApiResponse } from "@/types";
import type { AxiosError } from "axios";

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

  const {
    watch,
    trigger,
    formState: { touchedFields },
  } = form;

  const newPassword = watch("newPassword");
  const confirmNewPassword = watch("confirmNewPassword");

  useEffect(() => {
    if (touchedFields.confirmNewPassword) {
      trigger("confirmNewPassword");
    }
  }, [newPassword, trigger, touchedFields.confirmNewPassword]);

  useEffect(() => {
    if (touchedFields.newPassword) {
      trigger("newPassword");
    }
  }, [confirmNewPassword, trigger, touchedFields.newPassword]);

  const mismatchMessage = t("changePassword.validation.passwordMismatch");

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
      const axiosError = error as AxiosError<ApiResponse<null>>;
      const responseData = axiosError.response?.data;
      const invalidField = responseData?.invalidField as keyof ChangePasswordFormData | undefined;

      if (invalidField && invalidField in form.getValues()) {
        form.setError(invalidField, {
          type: "server",
          message: responseData?.message || t("changePassword.validation.serverError"),
        });
        form.setFocus(invalidField);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl rounded-2xl p-6 gap-6" showCloseButton={false}>
        <div className="flex flex-col gap-4">
          <Subtitle1 className="text-slate-900">{t("changePassword.title")}</Subtitle1>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FieldGroup className="gap-4">
              <Controller
                name="currentPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-1">
                    <MInputPassword
                      {...field}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder={t("changePassword.fields.currentPassword")}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      label={t("changePassword.fields.currentPassword")}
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
                      placeholder={t("changePassword.fields.newPassword")}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      label={t("changePassword.fields.newPassword")}
                    />
                    {fieldState.invalid &&
                      fieldState.error?.message &&
                      fieldState.error.message !== mismatchMessage && (
                        <FieldError errors={[fieldState.error]} />
                      )}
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
                      placeholder={t("changePassword.fields.confirmNewPassword")}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      label={t("changePassword.fields.confirmNewPassword")}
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
                  "min-w-40 h-10 text-white transition-colors bg-primary hover:bg-primary/90",
                )}
                loading={changePasswordMutation.isPending}
                disabled={changePasswordMutation.isPending}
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
