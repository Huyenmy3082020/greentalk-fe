"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as z from "zod";

import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { AInput } from "@/components/atoms/a-input";
import { MInputPassword } from "@/components/molecules/m-input-password";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { encryptKey } from "@/lib/helpers/encrypt-helper";
import { useAuth } from "@/services/hooks";

const loginSchema = (t: TFunction) =>
  z.object({
    id: z.string({ error: t("validation.id.required") }).min(1, { error: t("validation.id.min") }),
    password: z
      .string({ error: t("validation.password.required") })
      .min(1, { error: t("validation.password.min") }),
    rememberMe: z.boolean(),
  });

type LoginFormData = z.infer<ReturnType<typeof loginSchema>>;

export const OLoginForm = () => {
  const { t } = useTranslation("auth");

  const { login, isLoggingIn, rememberMe, user } = useAuth();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema(t)),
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
    <form onSubmit={form.handleSubmit(onSubmit)} className="gap-0 space-y-6">
      <FieldGroup>
        {/* Field ID */}
        <Controller
          name="id"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-1">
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
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        {/* Field Password */}
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => {
            return (
              <Field data-invalid={fieldState.invalid} className="gap-1">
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
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                <React.Activity mode={form?.formState?.errors?.root ? "visible" : "hidden"}>
                  <FieldError errors={[form?.formState?.errors?.root]} />
                </React.Activity>
              </Field>
            );
          }}
        />

        <Controller
          name="rememberMe"
          control={form.control}
          render={({ field }) => {
            return (
              <Field>
                <ACheckbox
                  id="rememberMe"
                  defaultChecked={false}
                  label={t("form.rememberMe")}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </Field>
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
