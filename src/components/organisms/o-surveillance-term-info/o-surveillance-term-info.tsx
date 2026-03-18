import { useNavigate } from "react-router";

import { OSurveillanceTermBasicPopup } from "./o-surveillance-term-basic-popup";
import { OSurveillanceTermCalendar } from "./o-surveillance-term-calendar";
import { OSurveillanceTermLegend } from "./o-surveillance-term-legend";
import { useSurveillanceTermContext } from "./o-surveillance-term-provider";
import { OSurveillanceTermSettings } from "./o-surveillance-term-settings";

import { AButton } from "@/components/atoms/a-button";
import { APageLoading } from "@/components/atoms/a-loading";

export const OSurveillanceTermInfo = () => {
  const navigate = useNavigate();
  const { isDetailLoading } = useSurveillanceTermContext();
  if (isDetailLoading) return <APageLoading />;
  return (
    <div>
      <div className="grid grid-cols-1 gap-4 2xl:grid-cols-12 2xl:space-y-6">
        <div className="2xl:col-span-8 space-y-4">
          <OSurveillanceTermCalendar />
          <OSurveillanceTermLegend />
        </div>
        <div className="2xl:col-span-4">
          <OSurveillanceTermSettings />
        </div>
      </div>
      <div className="flex justify-end">
        <AButton variant="outline" onClick={() => navigate(-1)}>
          戻る
        </AButton>
      </div>
      <OSurveillanceTermBasicPopup />
    </div>
  );
};
