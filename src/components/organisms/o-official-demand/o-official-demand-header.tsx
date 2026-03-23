import React from "react";
import { useTranslation } from "react-i18next";

import { OFFICIAL_DEMAND_POLLING_INTERVAL_MS } from "./o-official-demand.constants";
import { getCautionStyle } from "./o-official-demand.helper";

import { ARadioGroup, type ARadioItem } from "@/components/atoms/a-radio-group";
import { MPointSelectPopup } from "@/components/molecules/m-popup/m-point-select-popup/m-point-select-popup";
import { Card, CardContent } from "@/components/ui/card";
import { MAX_SELECTED_POINTS_OFFICIAL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useODBaseQuery } from "@/services/hooks";
import { type DemandPointSelect } from "@/types";

interface PointSelectorProps {
  currentPointSelected?: DemandPointSelect;
  pointsSelected: DemandPointSelect[];
  onSelectPoint: (point?: DemandPointSelect) => void;
  isSelectedPoints?: boolean;
  currentTime?: number;
}

export const OfficialDemandHeader = ({
  currentPointSelected,
  pointsSelected,
  onSelectPoint,
  isSelectedPoints,
  currentTime,
}: PointSelectorProps) => {
  const { t } = useTranslation("official-demand");

  const { data: officialDemandBase } = useODBaseQuery({
    currentTime,
    pathParams: {
      pointId: currentPointSelected?.pointId,
    },
    options: {
      enabled: !!currentPointSelected?.pointId,
      staleTime: 0,
      refetchInterval: OFFICIAL_DEMAND_POLLING_INTERVAL_MS,
    },
  });

  const [openPointSelectPopup, setOpenPointSelectPopup] = React.useState<boolean>(false);

  const hasAlert = React.useMemo(
    () => officialDemandBase && !!currentPointSelected?.pointId,
    [officialDemandBase, currentPointSelected?.pointId],
  );

  const pointOptions: ARadioItem[] = React.useMemo(
    () =>
      pointsSelected?.map((point) => ({
        id: String(point?.pointId),
        label: String(point?.pointName),
        value: String(point?.pointId),
      })),
    [pointsSelected],
  );

  const hasSelectPoint = React.useMemo(
    () => pointOptions && pointOptions?.length !== 0,
    [pointOptions],
  );

  const { color, border, background, title, message, backgroundMessage } = React.useMemo(
    () => getCautionStyle(officialDemandBase?.caution),
    [officialDemandBase?.caution],
  );

  const handleChangePoint = (value: string) => {
    const currentPoint = pointsSelected?.find((point) => String(point.pointId) === value);
    onSelectPoint(currentPoint);
  };

  return (
    <Card className="py-4 border-none">
      <CardContent className="flex flex-col sm:flex-row gap-2 items-center justify-between px-4">
        <div className="flex-1 flex items-center gap-4 flex-wrap">
          {isSelectedPoints && (
            <MPointSelectPopup
              isFavorite
              open={openPointSelectPopup}
              onOpenChange={setOpenPointSelectPopup}
              classNames={{
                trigger: "max-sm:self-start",
              }}
              isCheckUnit={false}
              maxPointSelected={MAX_SELECTED_POINTS_OFFICIAL}
            />
          )}

          <div
            className={cn(
              "border border-gray-200 p-2 rounded-[8px] w-fit",
              hasSelectPoint ? "visible" : "invisible",
            )}
          >
            <ARadioGroup
              value={String(currentPointSelected?.pointId)}
              onValueChange={handleChangePoint}
              items={pointOptions}
              variant="horizontal"
              size="sm"
              className="flex-wrap"
              classNames={{
                itemLabel: "truncate",
              }}
            />
          </div>
        </div>

        <div
          className={cn(
            "flex items-stretch rounded-lg overflow-hidden border border-border shadow-sm h-[58px] w-fit",
            hasAlert ? "visible" : "invisible",
            border,
          )}
        >
          <div
            className={cn(
              "min-w-[74px] flex items-center justify-center px-2 font-medium text-white",
              background,
            )}
          >
            {t(title)}
          </div>
          <div
            className={cn(
              "w-full flex items-center px-4 py-[8.5px] bg-card text-sm whitespace-pre-line",
              backgroundMessage,
              color,
            )}
          >
            {t(`${message}`)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
