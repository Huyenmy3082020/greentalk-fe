import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";

export const OSurveillanceInfoSettingActions = ({
  handleSave,
  handleCancel,
}: {
  handleSave: () => void;
  handleCancel: () => void;
}) => {
  const { t } = useTranslation("surveillance-info-setting");

  return (
    <div className="flex items-center justify-between mt-4">
      <AButton onClick={handleCancel} variant="outline" className="w-[120px]">
        {t("button.cancel")}
      </AButton>
      <AButton
        className="w-[120px] bg-green-600 hover:bg-green-700 text-white"
        onClick={handleSave}
      >
        {t("button.register")}
      </AButton>
    </div>
  );
};
