import { useQueryStates } from "nuqs";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { OPointGroupBasicFields } from "./o-point-group-basic-fields";
import { OPointGroupActions } from "./o-point-group-edit-actions";
import { OPointGroupInformation } from "./o-point-group-edit-information";
import { OPointGroupParentSelect } from "./o-point-group-select";
import { pointGroupSchema } from "./point-group-edit-schema";

import { H6 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { useI18nForm } from "@/hooks";
import { ROUTES, searchParams, serializeUrl } from "@/lib/configs";
import { usePointGroupMutations } from "@/services/hooks";
import {
  GroupTypeValue,
  PointGroupEditMod,
  type PointGroupEditModType,
  type PointGroupFormData,
} from "@/types";

export const OPointGroupForm = () => {
  const [params] = useQueryStates(searchParams);
  const pointGroupId = params.gid;
  const mode: PointGroupEditModType = pointGroupId
    ? PointGroupEditMod.edit
    : PointGroupEditMod.register;

  const { t } = useTranslation("point-group");

  const form = useI18nForm<PointGroupFormData>({
    schema: pointGroupSchema(t),
    defaultValues: {
      groupType: GroupTypeValue.main,
      groupName: "",
      groupDescription: "",
      mainGroupId: "",
      parentGroupId: "",
    },
  });

  const navigate = useNavigate();

  const groupType = form.watch("groupType");

  const { create } = usePointGroupMutations();
  const onSubmit = (data: PointGroupFormData) => {
    create({
      note: data.groupDescription,
      groupName: data.groupName,
      mainGroupId: data.mainGroupId ? +data.mainGroupId : undefined,
      upperGroupId: data.parentGroupId ? +data.parentGroupId : undefined,
    }).then((data) => {
      if (data) {
        navigate(
          serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_GROUP_EDIT, {
            gid: String(data.data.groupId),
          }),
        );
      }
    });

    // TODO: handle submit
  };

  /** Title changes based on mode: register vs edit */
  const pageTitle = mode === PointGroupEditMod.edit ? t("titleEdit") : t("title");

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

              <OPointGroupParentSelect form={form} mode={mode} disabled={groupType === "main"} />
            </FieldGroup>
          </CardContent>
        </Card>

        {mode === PointGroupEditMod.edit && <OPointGroupInformation />}

        <OPointGroupActions onCancel={() => navigate(ROUTES.DASHBOARD.UTILITY.POINT_GROUP_LIST)} />
      </form>
    </div>
  );
};
