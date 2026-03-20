import { useTranslation } from "react-i18next";

import { OGraphicTemplateImageUploadField } from "./o-graphic-template-image-upload-field";

import { Card, CardContent } from "@/components/ui/card";

export const OGraphicTemplateImageUploadList = () => {
  const { t } = useTranslation("graphic-template");
  return (
    <Card className="p-0  overflow-x-auto">
      <CardContent className="p-4 space-y-3 min-w-[850px] ">
        <OGraphicTemplateImageUploadField
          name="normal"
          imageKey="normalImage"
          urlKey="normalUrl"
          label={t("templateEdit.status.normal")}
          isDefault
        />
        <OGraphicTemplateImageUploadField
          name="minorWarning"
          imageKey="minorWarningImage"
          urlKey="minorWarningUrl"
          label={t("templateEdit.status.notice")}
        />
        <OGraphicTemplateImageUploadField
          name="majorWarning"
          imageKey="majorWarningImage"
          urlKey="majorWarningUrl"
          label={t("templateEdit.status.attention")}
        />
        <OGraphicTemplateImageUploadField
          name="minorAlarm"
          imageKey="minorAlarmImage"
          urlKey="minorAlarmUrl"
          label={t("templateEdit.status.alert")}
        />
        <OGraphicTemplateImageUploadField
          name="majorAlarm"
          imageKey="majorAlarmImage"
          urlKey="majorAlarmUrl"
          label={t("templateEdit.status.severeAlarm")}
        />
        <OGraphicTemplateImageUploadField
          name="secession"
          imageKey="secessionImage"
          urlKey="secessionUrl"
          label={t("templateEdit.status.disconnected")}
        />

        <OGraphicTemplateImageUploadField
          name="lock"
          imageKey="lockImage"
          urlKey="lockUrl"
          label={t("templateEdit.status.locking")}
        />

        <OGraphicTemplateImageUploadField
          name="error"
          imageKey="errorImage"
          urlKey="errorUrl"
          label={t("templateEdit.status.communicationError")}
        />
        <OGraphicTemplateImageUploadField
          name="start"
          imageKey="startImage"
          urlKey="startUrl"
          label={t("templateEdit.status.starting")}
        />
        <OGraphicTemplateImageUploadField
          name="on"
          imageKey="onImage"
          urlKey="onUrl"
          label={"ON"}
        />
        <OGraphicTemplateImageUploadField
          name="off"
          imageKey="offImage"
          urlKey="offUrl"
          label={"OFF"}
          showDivider={false}
        />
      </CardContent>
    </Card>
  );
};
