import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";

interface Props {
  onCancel?: () => void;
  canEdit: boolean;
}

export const OPointGroupActions = ({ onCancel, canEdit }: Props) => {
  const { t } = useTranslation("point-group");

  return (
    <div className="flex justify-end gap-4">
      <AButton type="button" variant="outline" onClick={onCancel}>
        {t("actions.cancel")}
      </AButton>

      {canEdit && (
        <AButton type="submit" className="btn-primary">
          {t("actions.submit")}
        </AButton>
      )}
    </div>
  );
};
