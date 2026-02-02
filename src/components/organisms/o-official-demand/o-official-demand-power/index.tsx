import React from "react";

import { PowerChart } from "./power-chart";

import type { ODPowerData } from "@/types";

import { ASwitchButton, type ASwitchButtonItem } from "@/components/atoms/a-switch";
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";

interface Props {
  powerData: ODPowerData | null;
}
export const OfficialDemandPower = ({ powerData }: Props) => {
  const buttons: [ASwitchButtonItem, ASwitchButtonItem] = React.useMemo(
    () => [
      {
        label: "Zoom",
      },
      {
        label: "1日",
      },
    ],
    [],
  );
  return (
    <Card className="py-4 border-none">
      <CardHeader className="px-4">
        <CardAction>
          <ASwitchButton
            buttons={buttons}
            classNames={{
              wrapper: "w-[135px]",
            }}
          />
        </CardAction>
      </CardHeader>
      <CardContent className="px-4">
        <PowerChart data={powerData} />
      </CardContent>
    </Card>
  );
};
