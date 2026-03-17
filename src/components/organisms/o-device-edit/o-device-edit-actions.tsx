import { AButton } from "@/components/atoms/a-button";

interface ODeviceEditActionsProps {
  t: (key: string) => string;
  handleSubmit: () => void;
  handleBackToList: () => void;
  isSaving: boolean;
  isEditMode: boolean;
}

export const ODeviceEditActions = ({
  t,
  handleSubmit,
  handleBackToList,
  isSaving,
  isEditMode,
}: ODeviceEditActionsProps) => (
  <div className="flex items-center justify-end gap-4 pt-4">
    <AButton variant="outline" type="button" onClick={handleBackToList}>
      {t("form.backToList")}
    </AButton>

    <AButton type="button" onClick={handleSubmit} loading={isSaving}>
      {isEditMode ? t("form.update") : t("form.register")}
    </AButton>
  </div>
);
