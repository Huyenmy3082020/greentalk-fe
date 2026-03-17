import { FormProvider } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";

import { OGraphicTemplateEditActions } from "./o-graphic-template-actions";
import { OGraphicTemplateBaseInfo } from "./o-graphic-template-base-info";
import { defaultTemplateEdit } from "./o-graphic-template-edit-default";
import { templateEditSchema, type TemplateFormValues } from "./o-graphic-template-edit-schema";
import { OGraphicTemplateImageUploadList } from "./o-graphic-template-upload-list";

import { useI18nForm } from "@/hooks";
import { getSearchParamValue } from "@/lib/configs";

export const OGraphicTemplateEditForm = () => {
  const location = useLocation();
  const templateId = getSearchParamValue(location.search, "grid") || "";
  const { t } = useTranslation("graphic-template");

  const form = useI18nForm<TemplateFormValues>({
    schema: templateEditSchema(t),
    defaultValues: defaultTemplateEdit,
    mode: "onChange",
  });

  // const { data: detailTemplate } = useTemplateDetailQuery(templateId, !!templateId);

  const onSubmit = (data: TemplateFormValues) => {
    void data;
  };

  return (
    <>
      <FormProvider {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit, (err) => console.log("error: ", err))}
          className="space-y-4"
        >
          <OGraphicTemplateBaseInfo templateId={templateId} />
          <OGraphicTemplateImageUploadList />
          <OGraphicTemplateEditActions isUpdate={!!templateId} />
        </form>
      </FormProvider>
    </>
  );
};
