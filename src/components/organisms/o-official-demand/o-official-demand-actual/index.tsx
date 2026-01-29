import React from "react";
import { useTranslation } from "react-i18next";

import { ActualChart } from "./actual-chart";

import type { ActualData } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";

interface Props {
  actualData: ActualData | null;
}
export const OfficialDemandActual = ({ actualData }: Props) => {
  const { t } = useTranslation("official-demand");
  return (
    <Card className="py-4 border-none">
      <CardHeader className="px-4">
        <CardAction>
          <AButton>{t("actual.comparisonDate")}</AButton>
        </CardAction>
      </CardHeader>
      <CardContent className="px-4">
        <ActualChart data={actualData} />
      </CardContent>
    </Card>
  );
};
