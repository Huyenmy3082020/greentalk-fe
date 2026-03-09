import { useTranslation } from "react-i18next";

import { OSurveillanceInfoDetailAlertTable } from "./o-surveillance-detail-alert-table";
import { OSurveillanceInfoBasic } from "./o-surveillance-detail-basic";
import { OSurveillanceSettingsTable } from "./o-surveillance-detail-settings-table";
import { useSurveillanceDetailData } from "./use-surveillance-detail-data";

import { AButton } from "@/components/atoms/a-button";
import { SurveillanceDetailMode } from "@/types";

export const OSurveillanceInfoDetail = () => {
  const { t } = useTranslation(["surveillance-info", "common"]);
  const { selectSurveillance, setSelectSurveillance } = useSurveillanceDetailData();

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="grid grid-cols-1 @5xl:grid-cols-10  gap-6">
          <OSurveillanceInfoBasic />
          <OSurveillanceInfoDetailAlertTable mode={SurveillanceDetailMode.NORMAL} />
        </div>
        <OSurveillanceSettingsTable
          mode={SurveillanceDetailMode.NORMAL}
          selectSurveillance={selectSurveillance}
          setSelectSurveillance={setSelectSurveillance}
        />

        {/* <ODeleteSurveillancePeriodDialog
        open={openDeleteDialog}
        row={selectedRow}
        pointId={pointId}
        onOpenChange={setOpenDeleteDialog}
        onSuccess={() => {
          setOpenDeleteDialog(false);
          setSelectedPeriodGroupId(null);
        }}
        onDeletingChange={setIsDeletingPeriodGroup}
      /> */}
      </div>
      <div className="flex w-full gap-2 justify-end">
        <AButton variant="outline" className="w-full sm:w-auto">
          {t("button.backToList", { ns: "common" })}
        </AButton>
      </div>
    </div>
  );
};
