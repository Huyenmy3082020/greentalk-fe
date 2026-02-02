import { useTranslation } from "react-i18next";

import { OfficialDemandActual } from "./o-official-demand-actual";
import { OfficialDemandAnticipation } from "./o-official-demand-anticipation";
import { OfficialDemandHeader } from "./o-official-demand-header";
import { OfficialDemandPower } from "./o-official-demand-power";
import { useOfficialDemandData } from "./use-official-demand-data";

import { H6 } from "@/components/atoms/a-typography";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const OfficialDemand = () => {
  const { t } = useTranslation("official-demand");
  const { points, selectedPoint, selectPoint, anticipationData, actualData, powerData } =
    useOfficialDemandData();
  return (
    <div className="space-y-4">
      <OfficialDemandHeader
        points={points}
        selectedPoint={selectedPoint}
        onSelectPoint={selectPoint}
      />
      <OfficialDemandAnticipation anticipationData={anticipationData} />
      <Accordion defaultValue={"powerUsage"} className="w-full" type="single">
        <AccordionItem value="actual">
          <AccordionTrigger>
            <H6>
              {t("actual.title", {
                pointName: actualData?.pointName || "",
                date: actualData?.actualDate || "--月--日",
              })}
            </H6>
          </AccordionTrigger>
          <AccordionContent>
            <OfficialDemandActual actualData={actualData} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="powerUsage">
          <AccordionTrigger>
            <H6>
              {t("power.title", {
                pointName: powerData?.pointName || "",
              })}
            </H6>
          </AccordionTrigger>
          <AccordionContent>
            <OfficialDemandPower powerData={powerData} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};
