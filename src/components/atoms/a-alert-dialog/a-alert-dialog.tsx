import { AlertDialogTitle } from "@radix-ui/react-alert-dialog";
import { useTranslation } from "react-i18next";

import { ALoading } from "../a-loading";
import { Content1, H6 } from "../a-typography";

import type { AAlertDialogProps } from "./a-alert-dialog.types";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * AAlertDialog
 *
 * Convenience wrapper for `AlertDialog` that:
 * - Renders a confirm/cancel dialog with title and description
 * - Applies button variants to the primary action
 * - Provides i18n fallbacks for cancel/continue labels
 */
export const AAlertDialog = ({
  title,
  description,
  cancelText,
  actionText,
  variant,
  children,
  cancelButtonProps,
  actionButtonProps,
  onAction,
  onCancel,
  isLoading,
  ...props
}: AAlertDialogProps) => {
  const { t } = useTranslation("common");
  const hasDescription = Boolean(description);
  const showCancel = cancelText !== undefined;
  return (
    <AlertDialog {...props}>
      {children && <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>}

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {typeof title === "string" ? <H6>{title}</H6> : title}
          </AlertDialogTitle>

          {hasDescription && (
            <Content1 className="text-secondary-foreground">{description}</Content1>
          )}
        </AlertDialogHeader>

        <AlertDialogFooter>
          {showCancel && (
            <AlertDialogCancel
              {...cancelButtonProps}
              className={cn(
                "min-w-[120px] cursor-pointer border-gray-600 text-gray-600",
                cancelButtonProps?.className,
              )}
              onClick={onCancel}
            >
              {cancelText ?? t("button.cancel")}
            </AlertDialogCancel>
          )}

          <AlertDialogAction
            disabled={isLoading || actionButtonProps?.disabled}
            {...actionButtonProps}
            className={cn(
              buttonVariants({ variant }),
              "min-w-[120px]",
              !isLoading && !actionButtonProps?.disabled && "cursor-pointer",
              actionButtonProps?.className,
            )}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (isLoading) return;
              onAction?.();
            }}
          >
            {isLoading && <ALoading />}
            {actionText ?? t("button.continue")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
