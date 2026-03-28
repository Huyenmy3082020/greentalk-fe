import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";

export const OSurveillanceInfoSettingActions = ({
  handleSave,
  handleCancel,
}: {
  handleSave: () => void;
  handleCancel: () => void;
}) => {
  const { t } = useTranslation(["surveillance-info-setting", "common"]);

  return (
    <div className="flex items-center justify-end gap-x-4 mt-4 pb-10">
      <AButton onClick={handleCancel} variant="outline" className="w-[160px]">
        {t("button.cancel", { ns: "common" })}
      </AButton>
      <AButton className="w-[160px] bg-primary hover:bg-primary/80 text-white" onClick={handleSave}>
        {t("button.register", { ns: "common" })}
      </AButton>
    </div>
  );
};
