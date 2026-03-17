import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { AButton } from "@/components/atoms/a-button";
import { ROUTES } from "@/lib/configs";

interface Props {
  isUpdate: boolean;
}

export const OGraphicTemplateEditActions = ({ isUpdate }: Props) => {
  const { t } = useTranslation("point-group");
  const navigate = useNavigate();
  return (
    <div className="flex justify-end gap-4">
      <AButton
        type="button"
        className="w-[154px]"
        variant="outline"
        onClick={() => {
          navigate(ROUTES.DASHBOARD.GRAPHIC.TEMPLATE_LIST);
        }}
      >
        {t("common:button.backToList")}
      </AButton>
      <AButton type="submit" className="w-[154px]">
        {isUpdate ? t("common:button.update") : t("common:button.register")}
      </AButton>
    </div>
  );
};
