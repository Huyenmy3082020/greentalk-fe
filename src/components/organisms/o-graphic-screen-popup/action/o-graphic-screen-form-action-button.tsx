"use client";

import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";

interface OFormActionButtonsProps {
  onCancel: () => void;
  onSubmit: () => void;
  cancelText?: string;
  submitText?: string;
  submitDisabled?: boolean;
  cancelDisabled?: boolean;
  className?: string;
}

export function OFormActionButtons({
  onCancel,
  onSubmit,
  cancelText,
  submitText,
  submitDisabled = false,
  cancelDisabled = false,
  className = "",
}: OFormActionButtonsProps) {
  const { t } = useTranslation("graphic");

  return (
    <div className={`flex items-center justify-end gap-3 ${className}`}>
      <AButton
        variant="outline"
        className="w-39"
        onClick={onCancel}
        disabled={cancelDisabled}
        type="button"
      >
        {cancelText || t("graphic.button.cancel")}
      </AButton>

      <AButton className="w-39" onClick={onSubmit} disabled={submitDisabled} type="button">
        {submitText || t("graphic.button.save")}
      </AButton>
    </div>
  );
}
