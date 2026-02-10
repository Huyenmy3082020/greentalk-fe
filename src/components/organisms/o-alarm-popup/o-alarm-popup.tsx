import { useQueryStates } from "nuqs";
import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { OAlarmPopupActions } from "./o-alarm-popup-actions";
import { OAlarmPopupContent } from "./o-alarm-popup-content";
import { OAlarmPopupHeader } from "./o-alarm-popup-header";
import { getAlarmInformation } from "./o-alarm-popup.helper";

import type { AlarmStatusType } from "@/types";

import { APageLoading } from "@/components/atoms/a-loading";
import { ROUTES } from "@/lib/configs";
import { searchParams } from "@/lib/search-params";
import { useAlarmPopupViewQuery } from "@/services/hooks";

export const OAlarmPopup = () => {
  const navigate = useNavigate();
  const { t } = useTranslation("alarm-popup");

  const [query] = useQueryStates(searchParams);
  const status = query?.status as AlarmStatusType;

  const { data, isLoading } = useAlarmPopupViewQuery(query?.eid);

  const alarmData = React.useMemo(() => {
    if (!data || !status) return undefined;
    return getAlarmInformation({
      data,
      status,
    });
  }, [data, status]);

  React.useEffect(() => {
    if (!status) {
      navigate(ROUTES.SYSTEM_ERROR);
    }
  }, [status, navigate]);

  if (isLoading) {
    return <APageLoading />;
  }
  return (
    <div className="w-screen h-screen flex items-center justify-center">
      <div className="w-full h-full max-w-[510px]">
        <OAlarmPopupHeader data={data} alarm={alarmData} status={status} />
        <div className="px-8 pb-8 pt-6 h-full max-h-[calc(100%-154px)] space-y-8 bg-slate-50">
          <div className="text-4xl font-bold text-center">{t(alarmData?.title ?? "")}</div>
          <OAlarmPopupContent data={data} status={status} />
          <OAlarmPopupActions data={data} status={status} />
        </div>
      </div>
    </div>
  );
};
