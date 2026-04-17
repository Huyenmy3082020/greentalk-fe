import { useTranslation } from "react-i18next";

import { OGraphicTemplateImageUploadField } from "./o-graphic-template-image-upload-field";

import { Card, CardContent } from "@/components/ui/card";

export const OGraphicTemplateImageUploadList = ({
  isTemplateDeleteFlag,
  updateTime,
}: {
  isTemplateDeleteFlag: boolean;
  updateTime: string;
}) => {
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
          isTemplateDeleteFlag={isTemplateDeleteFlag}
          updateTime={updateTime}
        />
        <OGraphicTemplateImageUploadField
          name="minorWarning"
          imageKey="minorWarningImage"
          urlKey="minorWarningUrl"
          isTemplateDeleteFlag={isTemplateDeleteFlag}
          updateTime={updateTime}
          label={t("templateEdit.status.notice")}
        />
        <OGraphicTemplateImageUploadField
          name="majorWarning"
          imageKey="majorWarningImage"
          isTemplateDeleteFlag={isTemplateDeleteFlag}
          urlKey="majorWarningUrl"
          updateTime={updateTime}
          label={t("templateEdit.status.attention")}
        />
        <OGraphicTemplateImageUploadField
          name="minorAlarm"
          isTemplateDeleteFlag={isTemplateDeleteFlag}
          imageKey="minorAlarmImage"
          urlKey="minorAlarmUrl"
          updateTime={updateTime}
          label={t("templateEdit.status.alert")}
        />
        <OGraphicTemplateImageUploadField
          name="majorAlarm"
          imageKey="majorAlarmImage"
          isTemplateDeleteFlag={isTemplateDeleteFlag}
          urlKey="majorAlarmUrl"
          updateTime={updateTime}
          label={t("templateEdit.status.severeAlarm")}
        />
        <OGraphicTemplateImageUploadField
          name="secession"
          isTemplateDeleteFlag={isTemplateDeleteFlag}
          imageKey="secessionImage"
          urlKey="secessionUrl"
          updateTime={updateTime}
          label={t("templateEdit.status.disconnected")}
        />

        <OGraphicTemplateImageUploadField
          name="lock"
          isTemplateDeleteFlag={isTemplateDeleteFlag}
          imageKey="lockImage"
          urlKey="lockUrl"
          updateTime={updateTime}
          label={t("templateEdit.status.locking")}
        />

        <OGraphicTemplateImageUploadField
          name="error"
          isTemplateDeleteFlag={isTemplateDeleteFlag}
          imageKey="errorImage"
          urlKey="errorUrl"
          updateTime={updateTime}
          label={t("templateEdit.status.communicationError")}
        />
        <OGraphicTemplateImageUploadField
          name="start"
          imageKey="startImage"
          isTemplateDeleteFlag={isTemplateDeleteFlag}
          urlKey="startUrl"
          updateTime={updateTime}
          label={t("templateEdit.status.starting")}
        />
        <OGraphicTemplateImageUploadField
          name="on"
          isTemplateDeleteFlag={isTemplateDeleteFlag}
          imageKey="onImage"
          updateTime={updateTime}
          urlKey="onUrl"
          label={"ON"}
        />
        <OGraphicTemplateImageUploadField
          name="off"
          imageKey="offImage"
          isTemplateDeleteFlag={isTemplateDeleteFlag}
          updateTime={updateTime}
          urlKey="offUrl"
          label={"OFF"}
          showDivider={false}
        />
      </CardContent>
    </Card>
  );
};
