import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";

interface Props {
  onCancel?: () => void;
  canEdit: boolean;
  isUpdate: boolean;
}

export const OPointGroupActions = ({ onCancel, canEdit, isUpdate }: Props) => {
  const { t } = useTranslation("point-group");

  return (
    <div className="flex justify-end gap-4">
      <AButton type="button" className="w-[154px]" variant="outline" onClick={onCancel}>
        {t("common:button.cancel")}
      </AButton>

      {canEdit && (
        <AButton type="submit" className="w-[154px]">
          {isUpdate ? t("common:button.update") : t("common:button.register")}
        </AButton>
      )}
    </div>
  );
};
