import { AButton } from "@/components/atoms/a-button";

interface ODeviceEditActionsProps {
  t: (key: string) => string;
  handleSubmit: () => void;
  handleBackToList: () => void;
  handleNavigatorBulkDevice: () => void;
  isSaving: boolean;
  isEditMode: boolean;
  diid: number;
}
const BULK_DEVICE_SOLAR_VIEW = 150100;
export const ODeviceEditActions = ({
  t,
  handleSubmit,
  handleBackToList,
  handleNavigatorBulkDevice,
  isSaving,
  isEditMode,
  diid,
}: ODeviceEditActionsProps) => {
  return (
    <>
      <div className="flex items-center justify-end gap-4 pt-4">
        <AButton variant="outline" type="button" onClick={handleBackToList}>
          {t("form.backToList")}
        </AButton>
        {diid === BULK_DEVICE_SOLAR_VIEW && (
          <AButton type="button" onClick={handleNavigatorBulkDevice}>
            {t("form.bulkDevice")}
          </AButton>
        )}
        <AButton type="button" onClick={handleSubmit} loading={isSaving}>
          {isEditMode ? t("form.update") : t("form.register")}
        </AButton>
      </div>
    </>
  );
};
