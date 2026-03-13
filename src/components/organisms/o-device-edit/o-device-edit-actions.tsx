import { AButton } from "@/components/atoms/a-button";

interface ODeviceEditActionsProps {
  t: (key: string) => string;
  handleSubmit: () => void;
  handleBackToList: () => void;
  isSaving: boolean;
}

export const ODeviceEditActions = ({
  t,
  handleSubmit,
  handleBackToList,
  isSaving,
}: ODeviceEditActionsProps) => (
  <div className="flex items-center justify-end gap-4 pt-4">
    <AButton variant="outline" type="button" onClick={handleBackToList}>
      {t("form.backToList")}
    </AButton>

    <AButton type="button" onClick={handleSubmit} loading={isSaving}>
      {t("form.register")}
    </AButton>
  </div>
);
