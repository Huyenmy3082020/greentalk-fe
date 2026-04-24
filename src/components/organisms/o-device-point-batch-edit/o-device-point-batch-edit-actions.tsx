import React from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useBlocker, useNavigate } from "react-router";
import { useShallow } from "zustand/shallow";

import { useDevicePointBatchEditContext } from "./o-device-point-batch-edit-provider";

import type { DevicePointBatchEditFormData } from "./o-device-point-batch-edit.schema";
import type { DevicePointsEditRequest } from "@/types";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";
import { AButton } from "@/components/atoms/a-button";
import { H6 } from "@/components/atoms/a-typography";
import { autoRedirectPath, ROUTES, serializeUrl } from "@/lib/configs";
import { notification } from "@/lib/notification";
import { useDevicePointBatchMutations } from "@/services/hooks";
import { useAuthStore } from "@/stores";

export const ODevicePointBatchEditActions = () => {
  const navigate = useNavigate();
  const { t } = useTranslation("device-batch");
  const { deviceId, data, formPattern, dataRefetch, deleteNavigatingRef } =
    useDevicePointBatchEditContext();
  const { register, isRegistering } = useDevicePointBatchMutations();
  const { isAuthenticated } = useAuthStore(
    useShallow((state) => ({
      isAuthenticated: state.isAuthenticated,
    })),
  );

  const { getValues, handleSubmit, control } = useFormContext<DevicePointBatchEditFormData>();

  const [confirmRegister, setConfirmRegister] = React.useState<boolean>(false);

  // ── useWatch để confirmRegisterTitle luôn reactive ────────────────────────
  const points = useWatch({ control, name: "points" });

  const makeCount = points.filter((p) => p.pointId === null && p.makeChecked).length;
  const updateCount = points.filter((p) => p.pointId !== null && p.updateChecked).length;
  const deleteCount = points.filter((p) => p.pointId !== null && p.deleteChecked).length;

  const confirmRegisterTitle = (
    <H6 className="flex flex-col">
      <span>{`${t("alerts.registerConfirmCreate")}${makeCount}${t("alerts.registerConfirmUnit")}`}</span>
      <span>{`${t("alerts.registerConfirmUpdate")}${updateCount}${t("alerts.registerConfirmUnit")}`}</span>
      <span>{`${t("alerts.registerConfirmDelete")}${deleteCount}${t("alerts.registerConfirmUnit")}`}</span>
      <span>{t("alerts.registerConfirmSuffix")}</span>
    </H6>
  );

  const blockerBack = useBlocker(({ currentLocation, nextLocation }) => {
    if (deleteNavigatingRef.current) return false;
    if (autoRedirectPath.includes(nextLocation.pathname)) return false;
    return (
      nextLocation.pathname !== currentLocation.pathname && !!data?.deviceId && !!isAuthenticated
    );
  });

  const handleBack = () => {
    navigate(
      serializeUrl(ROUTES.DASHBOARD.UTILITY.DEVICE_EDIT, {
        did: deviceId,
      }),
    );
  };

  const handleRegister = () => {
    const allPoints = getValues("points");
    const hasAnySelected = allPoints.some((p) =>
      p.pointId === null ? p.makeChecked : p.updateChecked || p.deleteChecked,
    );
    if (!hasAnySelected) {
      return notification.error(t("alerts.noPointSelected"));
    }
    setConfirmRegister(true);
  };

  // ── Map form data → API payload ───────────────────────────────────────────
  const onSubmit = async (formData: DevicePointBatchEditFormData) => {
    setConfirmRegister(false);

    const payload: DevicePointsEditRequest = {
      deviceId: Number(deviceId),
      dataList: formData.points
        ?.filter((p) => (p.pointId === null ? p.makeChecked : p.updateChecked))
        .map((p) => ({
          pointId: p.pointId,
          pointName: p.pointName,
          pointStatus: p.pointStatus,
          deviceDataId: p.deviceDataId,
          integral: p.integral,
          fractional: p.fractional,
        })),
      deleteIdList: formData.points
        .filter((p) => p.pointId !== null && p.deleteChecked)
        .map((p) => p.pointId),
    };

    await register(payload, {
      onSuccess: () => {
        formPattern.reset();
        dataRefetch();
      },
    });
  };

  const onInvalid = () => {
    setConfirmRegister(false);
  };

  return (
    <div className="flex items-center justify-end pt-2 gap-4">
      <AButton
        variant="outline"
        onClick={handleBack}
        className="w-[154px]"
        disabled={isRegistering}
      >
        {t("button.back", { ns: "common" })}
      </AButton>
      <AButton
        variant="default"
        type="button"
        loading={isRegistering}
        className="w-[154px]"
        onClick={handleRegister}
      >
        {t("button.register", { ns: "common" })}
      </AButton>

      <AAlertDialog
        open={blockerBack.state === "blocked"}
        title={t("alerts.back")}
        cancelText={t("button.cancel", { ns: "common" })}
        actionText={t("button.confirm", { ns: "common" })}
        onAction={() => blockerBack?.proceed?.()}
        onCancel={() => blockerBack?.reset?.()}
      />

      <AAlertDialog
        title={confirmRegisterTitle}
        open={confirmRegister}
        cancelText={t("button.cancel", { ns: "common" })}
        actionText={t("button.confirm", { ns: "common" })}
        onAction={handleSubmit(onSubmit, onInvalid)}
        onCancel={() => setConfirmRegister(false)}
      />
    </div>
  );
};
