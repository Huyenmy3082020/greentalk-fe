import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { OPointGroupBasicFields } from "./o-point-group-basic-fields";
import { OPointGroupActions } from "./o-point-group-edit-actions";
import { OPointGroupInformation } from "./o-point-group-edit-information";
import { OPointGroupParentSelect } from "./o-point-group-select";
import { pointGroupSchema } from "./point-group-edit-schema";

import type { PointGroupFormData } from "@/types";

import { H6 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { useI18nForm } from "@/hooks";
import { ROUTES } from "@/lib/configs";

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

  const navigate = useNavigate();

  const groupType = form.watch("groupType");
  console.log("groupType: ", groupType);

  const onSubmit = (_data: PointGroupFormData) => {
    console.log(_data);
    // TODO: handle submit
  };

  /** Title changes based on mode: register vs edit */
  const pageTitle = mode === "edit" ? t("titleEdit") : t("title");

  return (
    <div>
      <H6 className="mb-4">{pageTitle}</H6>

      <form
        onSubmit={form.handleSubmit(onSubmit, (err) => console.log("error: ", err))}
        className="space-y-4"
      >
        {/* ===== BASIC FORM ===== */}
        <Card>
          <CardContent className="px-4">
            <FieldGroup className="gap-4">
              <OPointGroupBasicFields form={form} mode={mode} />

              <OPointGroupParentSelect form={form} disabled={groupType === "main"} />
            </FieldGroup>
          </CardContent>
        </Card>

        {mode === "edit" && <OPointGroupInformation />}

        <OPointGroupActions onCancel={() => navigate(ROUTES.DASHBOARD.UTILITY.POINT_GROUP_LIST)} />
      </form>
    </div>
  );
};
