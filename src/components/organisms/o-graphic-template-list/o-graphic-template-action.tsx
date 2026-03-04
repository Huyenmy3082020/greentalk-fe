import { ListIcon, PlusIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { AButton } from "@/components/atoms/a-button";
import { ROUTES } from "@/lib/configs";

export const OGraphicTemplateAction = () => {
  const { t } = useTranslation("graphic-template");
  const navigate = useNavigate();

  const handleOnClickListGraphic = () => {
    navigate(ROUTES.DASHBOARD.GRAPHIC.LIST);
  };
  const handleOnClickNewRegistration = () => {
    navigate(ROUTES.DASHBOARD.GRAPHIC.TEMPLATE_EDIT);
  };

  return (
    <div className="flex justify-end gap-4">
      <AButton iconLeft={<ListIcon />} onClick={handleOnClickListGraphic}>
        {t("button.listGraphic")}
      </AButton>
      <AButton iconLeft={<PlusIcon />} onClick={handleOnClickNewRegistration}>
        {t("button.newRegistration")}
      </AButton>
    </div>
  );
};
