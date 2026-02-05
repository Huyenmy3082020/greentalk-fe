import { useTranslation } from "react-i18next";

import { getCautionStyle } from "./o-official-demand.helper";

import { ARadioGroup, type ARadioItem } from "@/components/atoms/a-radio-group";
import { MPointSelectPopup } from "@/components/molecules/m-popup/m-point-select-popup";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { type PointInfo } from "@/types";

interface PointSelectorProps {
  points: Partial<PointInfo>[];
  selectedPoint: string;
  onSelectPoint: (pointId: string) => void;
}

export const OfficialDemandHeader = ({
  points,
  selectedPoint,
  onSelectPoint,
}: PointSelectorProps) => {
  const { t } = useTranslation("official-demand");
  const pointOptions: ARadioItem[] = points?.map((point) => ({
    id: String(point?.pointId),
    label: String(point?.pointName),
    value: String(point?.pointId),
  }));

  const { color, border, background, caution, message, backgroundMessage } = getCautionStyle(10);

  return (
    <Card className="py-4 border-none">
      <CardContent className="flex flex-col sm:flex-row gap-2 items-center justify-between px-4">
        <MPointSelectPopup
          classNames={{
            trigger: "max-sm:self-start",
          }}
        />
        <div className="border border-gray-200 p-2 rounded-[8px]">
          <ARadioGroup
            value={selectedPoint}
            onValueChange={onSelectPoint}
            items={pointOptions}
            variant="horizontal"
          />
        </div>
        <div
          className={cn(
            "w-full sm:w-xs flex items-stretch rounded-lg overflow-hidden border border-border shadow-sm h-[58px]",
            border,
          )}
        >
          <div
            className={cn(
              "flex items-center justify-center px-2 font-medium text-white",
              background,
            )}
          >
            {caution === 0 ? "通常" : caution === 5 ? "注意" : caution === 10 ? "エラー!!" : "監視"}
          </div>
          <div
            className={cn(
              "flex items-center px-4 py-[8.5px] bg-card text-sm max-w-xs whitespace-pre-line",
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
