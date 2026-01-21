"use client";

import * as React from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as z from "zod";

import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { MInputPassword } from "@/components/molecules/m-input-password";
import { FieldGroup } from "@/components/ui/field";
import { useI18nForm } from "@/hooks";
import { PROHIBITED_CHARS_REGEX } from "@/lib/constants";
import { encryptKey } from "@/lib/helpers/encrypt-helper";
import { useAuth } from "@/services/hooks";

const loginSchema = (t: TFunction) =>
  z.object({
    id: z
      .string({ error: t("validation.id.required") })
      .min(1, { error: t("validation.id.min") })
      .max(64, { error: t("validation.id.max") })
      .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
        message: t("validation.id.prohibitedCharacters"),
      }),
    password: z
      .string({ error: t("validation.password.required") })
      .min(1, { error: t("validation.password.min") })
      .max(64, { error: t("validation.password.max") })
      .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
        message: t("validation.password.prohibitedCharacters"),
      }),
    rememberMe: z.boolean(),
  });

type LoginFormData = z.infer<ReturnType<typeof loginSchema>>;

export const OLoginForm = () => {
  const { t } = useTranslation("auth");

  const { login, isLoggingIn, rememberMe, user } = useAuth();

  const form = useI18nForm<LoginFormData>({
    schema: loginSchema(t),
    defaultValues: {
      rememberMe,
      id: user?.userId ?? "",
      password: "",
    },
    shouldFocusError: true,
  });

  const onSubmit = async (data: LoginFormData) => {
    const encryptPassword = await encryptKey(data.password);

    const params = {
      userId: data.id,
      password: encryptPassword,
      rememberMe: data.rememberMe,
    };

    await login(params, {
      onError: () => {
        form.setError("root", {
          message: t("validation.root.notCorrect"),
        });
      },
    });
  };

  const handleInputChange = () => {
    if (!form.formState.errors.root) return;
    form.clearErrors("root"); // Delete error api when user input
  };
  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="gap-0 space-y-8">
      <FieldGroup className="gap-6">
        {/* Field ID */}
        <Controller
          name="id"
          control={form.control}
          render={({ field, fieldState }) => (
            <AField data-invalid={fieldState.invalid} className="gap-1">
              <AInput
                {...field}
                value={field.value}
                onChange={(e) => {
                  field.onChange(e);
                  handleInputChange();
                }}
                id={field.name}
                aria-invalid={fieldState.invalid}
                label="ID"
                placeholder="ID"
              />
              {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
            </AField>
          )}
        />
        {/* Field Password */}
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => {
            return (
              <AField data-invalid={fieldState.invalid} className="gap-1">
                <MInputPassword
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    handleInputChange();
                  }}
                  id="password"
                  aria-invalid={fieldState.invalid}
                  label={t("form.password")}
                  placeholder={t("form.passwordPlaceholder")}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                <React.Activity mode={form?.formState?.errors?.root ? "visible" : "hidden"}>
                  <AFieldError errors={[form?.formState?.errors?.root]} />
                </React.Activity>
              </AField>
            );
          }}
        />

        <Controller
          name="rememberMe"
          control={form.control}
          render={({ field }) => {
            return (
              <AField>
                <ACheckbox
                  id="rememberMe"
                  defaultChecked={false}
                  label={t("form.rememberMe")}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="size-5"
                />
              </AField>
            );
          }}
        />
      </FieldGroup>

      {/* Login Button */}
      <AButton type="submit" className="w-full h-12" loading={isLoggingIn}>
        {t("form.submit")}
      </AButton>
    </form>
  );
};
