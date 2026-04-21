import { useEffect } from "react";
import { FormProvider } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";

import { OGraphicTemplateEditActions } from "./o-graphic-template-actions";
import { OGraphicTemplateBaseInfo } from "./o-graphic-template-base-info";
import { defaultTemplateEdit } from "./o-graphic-template-edit-default";
import {
  IMAGE_TEMPLATE_KEYS,
  templateEditSchema,
  type TemplateFormValues,
} from "./o-graphic-template-edit-schema";
import { convertApiToImageField, convertImageFieldToApi } from "./o-graphic-template-helper";
import { OGraphicTemplateImageUploadList } from "./o-graphic-template-upload-list";

import type { GraphicTemplateRequest } from "@/types/graphic-template";

import { useI18nForm } from "@/hooks";
import { getSearchParamValue, ROUTES, serializeUrl } from "@/lib/configs";
import {
  useGraphicTemplateMutations,
  useTemplateDetailQuery,
} from "@/services/hooks/use-graphic-template";

export const OGraphicTemplateEditForm = () => {
  const location = useLocation();
  const templateId = getSearchParamValue(location.search, "grid") || "";

  const { t } = useTranslation("graphic-template");

  const form = useI18nForm<TemplateFormValues>({
    schema: templateEditSchema(t),
    defaultValues: defaultTemplateEdit,
    mode: "onChange",
  });
  const { data: detailTemplate, refetch } = useTemplateDetailQuery(templateId, !!templateId);
  const isTemplateDeleteFlag = detailTemplate?.templateDeletableFlag === "1";
  const { createTemplate, updateTemplate, isCreateTemplate, isUpdateTemplate, updatedAt } =
    useGraphicTemplateMutations();

  useEffect(() => {
    if (!detailTemplate) return;

    form.reset({
      templateName: detailTemplate.templateName,
      imageSizeMode: detailTemplate.imageWidth ? "1" : "0",
      imageWidth: detailTemplate.imageWidth ? String(detailTemplate.imageWidth) : undefined,
      imageHeight: detailTemplate.imageHeight ? String(detailTemplate.imageHeight) : undefined,

      normal: convertApiToImageField(detailTemplate.normalUrl, "normalImage", "normalUrl"),
      minorWarning: convertApiToImageField(
        detailTemplate.minorWarningUrl,
        "minorWarningImage",
        "minorWarningUrl",
      ),
      majorWarning: convertApiToImageField(
        detailTemplate.majorWarningUrl,
        "majorWarningImage",
        "majorWarningUrl",
      ),
      minorAlarm: convertApiToImageField(
        detailTemplate.minorAlarmUrl,
        "minorAlarmImage",
        "minorAlarmUrl",
      ),
      majorAlarm: convertApiToImageField(
        detailTemplate.majorAlarmUrl,
        "majorAlarmImage",
        "majorAlarmUrl",
      ),
      secession: convertApiToImageField(
        detailTemplate.secessionUrl,
        "secessionImage",
        "secessionUrl",
      ),
      lock: convertApiToImageField(detailTemplate.lockUrl, "lockImage", "lockUrl"),
      error: convertApiToImageField(detailTemplate.errorUrl, "errorImage", "errorUrl"),
      start: convertApiToImageField(detailTemplate.startUrl, "startImage", "startUrl"),
      on: convertApiToImageField(detailTemplate.onUrl, "onImage", "onUrl"),
      off: convertApiToImageField(detailTemplate.offUrl, "offImage", "offUrl"),
    });
  }, [detailTemplate, form]);

  const navigate = useNavigate();
  const onSubmit = async (data: TemplateFormValues) => {
    try {
      const body = {
        templateName: data?.templateName,
        imageHeight:
          data?.imageHeight && data.imageSizeMode === "1" ? String(data?.imageHeight) : "",
        imageWidth: data?.imageWidth && data.imageSizeMode === "1" ? String(data?.imageWidth) : "",
        ...IMAGE_TEMPLATE_KEYS.reduce((acc, key) => {
          return {
            ...acc,
            ...convertImageFieldToApi(key, data[key]),
          };
        }, {}),
      } as GraphicTemplateRequest;
      if (templateId) {
        const res = await updateTemplate({
          templateId: templateId,
          ...body,
        });
        if (res) {
          refetch();
        }
      } else {
        const res = await createTemplate(body);
        if (res) {
          navigate(
            serializeUrl(ROUTES.DASHBOARD.GRAPHIC.TEMPLATE_EDIT, {
              grid: String(res.data.templateId),
            }),
          );
        }
      }
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <>
      <FormProvider {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit, (err) => console.log("error: ", err))}
          className="space-y-4"
        >
          <OGraphicTemplateBaseInfo
            templateId={templateId}
            isTemplateDeleteFlag={isTemplateDeleteFlag}
          />
          <OGraphicTemplateImageUploadList
            isTemplateDeleteFlag={isTemplateDeleteFlag}
            updateTime={updatedAt ?? ""}
          />
          <OGraphicTemplateEditActions
            isUpdate={!!templateId}
            isLoading={isCreateTemplate || isUpdateTemplate}
            isTemplateDeleteFlag={isTemplateDeleteFlag}
          />
        </form>
      </FormProvider>
    </>
  );
};
