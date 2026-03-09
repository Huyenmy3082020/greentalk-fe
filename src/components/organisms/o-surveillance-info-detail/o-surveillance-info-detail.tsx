import { useTranslation } from "react-i18next";

import { OSurveillanceInfoDetailAlertTable } from "./o-surveillance-info-detail-alert-table";
import { OSurveillanceInfoBasic } from "./o-surveillance-info-detail-basic";
import { OSurveillanceSettingsTable } from "./o-surveillance-settings-table";

import { AButton } from "@/components/atoms/a-button";
import { SurveillanceInfoAlertMode } from "@/types";

export const OSurveillanceInfoDetail = () => {
  const { t: tCommon } = useTranslation("common");

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="grid grid-cols-1 @5xl:grid-cols-10  gap-6">
          <OSurveillanceInfoBasic />
          <OSurveillanceInfoDetailAlertTable mode={SurveillanceInfoAlertMode.NORMAL} />
        </div>
        <div>
          <OSurveillanceSettingsTable mode={SurveillanceInfoAlertMode.NORMAL} />
        </div>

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
      <div className="flex w-full flex-col gap-2 sm:flex-row md:ml-auto md:w-auto">
        <AButton variant="outline" className="w-full sm:w-auto">
          {tCommon("button.backToList")}
        </AButton>
      </div>
    </div>
  );
};
