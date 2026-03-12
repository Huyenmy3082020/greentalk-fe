import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";

import { OPointGroupBasicFields } from "./o-point-group-basic-fields";
import { OPointGroupActions } from "./o-point-group-edit-actions";
import { OPointGroupInformation } from "./o-point-group-edit-information";
import { OPointGroupParentSelect } from "./o-point-group-select";
import { pointGroupSchema } from "./point-group-edit-schema";

import { H6 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { useI18nForm } from "@/hooks";
import { usePermission } from "@/hooks/use-permission";
import { getSearchParamValue, ROUTES } from "@/lib/configs";
import { PERMISSIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { usePointGroupDetailQuery, usePointGroupMutations } from "@/services/hooks";
import {
  GroupTypeValue,
  PointGroupEditMod,
  type PointGroupEditModType,
  type PointGroupFormData,
} from "@/types";

export const OPointGroupForm = () => {
  const location = useLocation();
  const pointGroupId = getSearchParamValue(location.search, "gid") || "";
  const canEdit = usePermission(PERMISSIONS.POINT_GROUP.EDIT);

  const mode: PointGroupEditModType = pointGroupId
    ? PointGroupEditMod.EDIT
    : PointGroupEditMod.REGISTER;

  const isPointMainDefault = pointGroupId === "0";

  const { t } = useTranslation("point-group");

  const form = useI18nForm<PointGroupFormData>({
    schema: pointGroupSchema(t, isPointMainDefault),
    defaultValues: {
      groupType: GroupTypeValue.MAIN,
      groupName: "",
      groupDescription: "",
      mainGroupId: "",
      parentGroupId: "",
    },
    mode: "onChange",
  });

  const navigate = useNavigate();

  const groupType = form.watch("groupType");

  const { data: dataPointGroupDetail, refetch } = usePointGroupDetailQuery(
    Number(pointGroupId),
    !!pointGroupId,
  );

  useEffect(() => {
    if (dataPointGroupDetail && mode === PointGroupEditMod.EDIT) {
      form.reset({
        groupDescription: dataPointGroupDetail.note,
        groupName: dataPointGroupDetail.groupName,
        mainGroupId:
          dataPointGroupDetail.mainGroupId === null ? "" : String(dataPointGroupDetail.mainGroupId),
        parentGroupId:
          dataPointGroupDetail.upperGroupId === null
            ? ""
            : String(dataPointGroupDetail.upperGroupId),
        groupType: dataPointGroupDetail.groupKind,
      });
    }
  }, [dataPointGroupDetail, form, mode]);

  const { create, update } = usePointGroupMutations();

  const onSubmit = (data: PointGroupFormData) => {
    const body = {
      note: data.groupDescription,
      groupName: data.groupName,
      mainGroupId:
        data.groupType === GroupTypeValue.MAIN ? null : data.mainGroupId ? +data.mainGroupId : null,
      upperGroupId:
        data.groupType === GroupTypeValue.MAIN
          ? null
          : data.parentGroupId
            ? +data.parentGroupId
            : null,

      groupKind: data.groupType,
    };

    if (pointGroupId) {
      update({
        ...body,
        groupId: Number(pointGroupId),
      }).then((data) => {
        if (data) {
          refetch();
        }
      });
      return;
    }

    create(body).then((data) => {
      if (data) {
        navigate(`${ROUTES.DASHBOARD.UTILITY.POINT_GROUP_EDIT}?gid=${String(data.data.groupId)}`, {
          replace: true,
        });
      }
    });
    // TODO: handle submit
  };

  /** Title changes based on mode: register vs edit */
  const pageTitle = mode === PointGroupEditMod.EDIT ? t("titleEdit") : t("title");

  return (
    <div>
      <H6 className="mb-4">{pageTitle}</H6>

      <form
        onSubmit={form.handleSubmit(onSubmit, (err) => console.log("error: ", err))}
        className="space-y-4"
      >
        {/* ===== BASIC FORM ===== */}

        <Card className="p-0">
          <CardContent className="p-4">
            <FieldGroup className={cn(canEdit ? "gap-4" : "gap-2")}>
              <OPointGroupBasicFields
                form={form}
                mode={mode}
                pointGroupId={pointGroupId}
                isPointMainDefault={isPointMainDefault}
                canEdit={canEdit}
              />

              {!isPointMainDefault && (
                <OPointGroupParentSelect
                  form={form}
                  mode={mode}
                  disabled={groupType === GroupTypeValue.MAIN}
                  pointGroupId={pointGroupId}
                  canEdit={canEdit}
                />
              )}
            </FieldGroup>
          </CardContent>
        </Card>

        {mode === PointGroupEditMod.EDIT && pointGroupId && (
          <OPointGroupInformation
            canEdit={canEdit}
            pointGroupId={pointGroupId}
            isPointMainDefault={isPointMainDefault}
          />
        )}

        <OPointGroupActions
          canEdit={canEdit}
          isUpdate={!!pointGroupId}
          onCancel={() => {
            form.reset({});
            navigate(ROUTES.DASHBOARD.UTILITY.POINT_GROUP_LIST);
          }}
        />
      </form>
    </div>
  );
};
