import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, type FieldValues, type UseFormProps, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { z } from "zod";

interface UseI18nFormProps<TFieldValues extends FieldValues> extends Omit<
  UseFormProps<TFieldValues>,
  "resolver"
> {
  schema: z.ZodType<TFieldValues>;
}

/**
 * Custom hook that wraps useForm with automatic re-validation when language changes.
 * This ensures Zod error messages are updated when the user switches languages.
 *
 * @param schema - Zod schema for form validation (should be memoized with current language)
 * @param options - Standard React Hook Form options (excluding resolver)
 * @returns UseFormReturn instance
 *
 * @example
 * const schema = useMemo(() => loginSchema(t), [t]);
 * const form = useI18nForm({
 *   schema,
 *   defaultValues: { ... }
 * });
 */
export const useI18nForm = <TFieldValues extends FieldValues = FieldValues>({
  schema,
  ...options
}: UseI18nFormProps<TFieldValues>): UseFormReturn<TFieldValues> => {
  const { i18n } = useTranslation();

  const form = useForm<TFieldValues>({
    shouldFocusError: true,
    ...options,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema as any),
  });

  // Re-validate form when language changes to update  error messages
  useEffect(() => {
    const hasErrors = Object.keys(form.formState.errors).length > 0;
    if (hasErrors) {
      form.trigger();
    }
  }, [i18n.language, form]);

  return form;
};
