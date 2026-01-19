import { useTranslation } from "react-i18next";

import { OPointGroupBasicFields } from "./o-point-group-basic-fields";
import { OPointGroupActions } from "./o-point-group-edit-actions";
import { OPointGroupInformation } from "./o-point-group-edit-information";
import { OPointGroupParentSelect } from "./o-point-group-select";
import { pointGroupSchema } from "./point-group-edit-schema";

import type { PointGroupFormData } from "@/types";

import { Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { useI18nForm } from "@/hooks";
interface Props {
  mode: "register" | "edit";
}

export const OPointGroupForm = ({ mode }: Props) => {
  const { t } = useTranslation("point-group");

  const form = useI18nForm<PointGroupFormData>({
    schema: pointGroupSchema(t),
    defaultValues: {
      groupType: "sub",
      groupName: "",
      groupDescription: "",
      mainGroupId: "",
      parentGroupId: "",
    },
  });

  const groupType = form.watch("groupType");

  const onSubmit = (data: PointGroupFormData) => {
    console.log(mode, data);
  };

  return (
    <div>
      <Subtitle1 className="mb-2">{t("title")}</Subtitle1>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* ===== BASIC FORM ===== */}
        <Card>
          <CardContent className="px-4 py-6">
            <FieldGroup className="gap-4">
              <OPointGroupBasicFields form={form} />

              <OPointGroupParentSelect form={form} disabled={groupType === "main"} />
            </FieldGroup>
          </CardContent>
        </Card>
        {mode === "edit" && <OPointGroupInformation />}

        <OPointGroupActions />
      </form>
    </div>
  );
};
