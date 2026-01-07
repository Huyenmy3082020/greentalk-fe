import { useTranslation } from "react-i18next";

import type { DialogProps } from "./a-dialog.types";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * ADialog
 *
 * Convenience wrapper for `AlertDialog` that:
 * - Renders a confirm/cancel dialog with title and description
 * - Applies button variants to the primary action
 * - Provides i18n fallbacks for cancel/continue labels
 */
export const ADialog = ({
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
  ...props
}: DialogProps) => {
  const { t } = useTranslation("common");
  const hasDescription = Boolean(description);

  return (
    <AlertDialog {...props}>
      {children && <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {hasDescription && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            {...cancelButtonProps}
            className={cn("min-w-[120px] cursor-pointer", cancelButtonProps?.className)}
            onClick={onCancel}
          >
            {cancelText ?? t("button.cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            {...actionButtonProps}
            className={cn(
              buttonVariants({ variant }),
              "min-w-[120px] cursor-pointer",
              actionButtonProps?.className,
            )}
            onClick={onAction}
          >
            {actionText ?? t("button.continue")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
