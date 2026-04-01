import React from "react";
import { useTranslation } from "react-i18next";

import { useDevicePointBatchEditContext } from "./o-device-point-batch-edit-provider";

import { MInfoCard, type MInfoCardRow } from "@/components/molecules/m-info-card";

export const ODevicePointBatchEditInfo = () => {
  const { t } = useTranslation("device-batch");
  const { data } = useDevicePointBatchEditContext();

  const rows: MInfoCardRow[] = React.useMemo(() => {
    return [
      { label: t("deviceId"), value: String(data?.deviceId ?? "") },
      { label: t("deviceName"), value: data?.deviceName },
      { label: t("deviceMakerName"), value: data?.deviceMakerName },
      { label: t("deviceType"), value: data?.deviceType },
      { label: t("deviceProductName"), value: data?.deviceProduceName },
    ];
  }, [t, data]);

  return <MInfoCard rows={rows} title="" />;
};
