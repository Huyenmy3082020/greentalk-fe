import { useTranslation } from "react-i18next";

import { AButton } from "../a-button";
import { ButtonText, H6 } from "../a-typography";

import type { ADialogProps } from "./a-dialog.types";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * ADialog
 *
 * A flexible dialog component that supports custom body content:
 * - Renders a dialog with a title header
 * - Accepts any children as body content (tables, forms, etc.)
 * - Optional footer with cancel/confirm buttons or custom footer
 * - Controlled open state
 */
export const ADialog = ({
  title,
  children,
  open,
  onOpenChange,
  showCloseButton = false,
  showCancelButton = true,
  showConfirmButton = true,
  className,
  cancelText,
  confirmText,
  onCancel,
  onConfirm,
  isLoading,
  footer,
  classNames,
  trigger,
  header,
  description,
  disableOutsideClick,
  onInteractOutside,
  confirmButtonProps,
  cancelButtonProps,
}: ADialogProps) => {
  const { t } = useTranslation("common");

  const handleCancel = () => {
    onCancel?.();
    onOpenChange?.(false);
  };

  const handleConfirm = () => {
    onConfirm?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && (
        <DialogTrigger asChild className={classNames?.trigger}>
          {trigger}
        </DialogTrigger>
      )}

      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={
          isLoading || disableOutsideClick ? (e) => e.preventDefault() : onInteractOutside
        }
        aria-describedby={undefined}
        className={cn("max-h-[90vh] rounded-2xl p-6 gap-6 overflow-y-auto", className)}
        showCloseButton={showCloseButton}
      >
        {!header ? (
          <DialogHeader>
            {title && (
              <DialogTitle>
                <H6 className="text-foreground font-semibold">{title}</H6>
              </DialogTitle>
            )}
            {description && <DialogDescription>{description}</DialogDescription>}
          </DialogHeader>
        ) : (
          header
        )}

        {/* Body Content */}
        {children}

        {/* Footer */}
        {!footer ? (
          <DialogFooter className="gap-3">
            {showCancelButton && (
              <AButton
                type="button"
                variant="outline"
                className="min-w-[90px] h-10"
                onClick={handleCancel}
                disabled={isLoading}
                {...cancelButtonProps}
              >
                <ButtonText className="text-current">{cancelText ?? t("button.cancel")}</ButtonText>
              </AButton>
            )}
            {showConfirmButton && (
              <AButton
                type="button"
                variant="default"
                className="min-w-[90px] h-10"
                onClick={handleConfirm}
                loading={isLoading}
                {...confirmButtonProps}
              >
                <ButtonText className="text-white">{confirmText ?? t("button.confirm")}</ButtonText>
              </AButton>
            )}
          </DialogFooter>
        ) : (
          footer
        )}
      </DialogContent>
    </Dialog>
  );
};
