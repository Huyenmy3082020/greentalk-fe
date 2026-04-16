import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { OSurveillanceInfoDetailAlertTable } from "./o-surveillance-detail-alert-table";
import { OSurveillanceInfoBasic } from "./o-surveillance-detail-basic";
import { OSurveillanceSettingsTable } from "./o-surveillance-detail-settings-table";
import { useSurveillanceDetailData } from "./use-surveillance-detail-data";

import { AButton } from "@/components/atoms/a-button";
import { ROUTES } from "@/lib/configs";

export const OSurveillanceInfoDetail = () => {
  const navigate = useNavigate();
  const { t } = useTranslation(["surveillance-info", "common"]);
  const {
    isLoadingDetail,
    isLoadingDetailAlert,
    surveillanceDetail,
    surveillanceDetailAlert,
    selectSurveillance,
    setSelectSurveillance,
  } = useSurveillanceDetailData();

  const isNoDataAlert = selectSurveillance !== null;
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="grid grid-cols-1 @5xl:grid-cols-10  gap-6">
          <OSurveillanceInfoBasic detail={surveillanceDetail} />
          <OSurveillanceInfoDetailAlertTable
            isLoading={isLoadingDetailAlert}
            detail={surveillanceDetail}
            isNoDataAlert={isNoDataAlert}
            data={surveillanceDetailAlert?.alertHistoryList}
          />
        </div>
        <OSurveillanceSettingsTable
          isLoading={isLoadingDetail}
          detail={surveillanceDetail}
          selectSurveillance={selectSurveillance}
          setSelectSurveillance={setSelectSurveillance}
        />
      </div>
      <div className="flex w-full gap-2 justify-end">
        <AButton
          variant="outline"
          className="w-full sm:w-auto"
          onClick={() => navigate(ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_LIST)}
        >
          {t("button.backToList", { ns: "common" })}
        </AButton>
      </div>
    </div>
  );
};
