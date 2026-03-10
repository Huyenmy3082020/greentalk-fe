import type { MInfoCardProps } from "./m-info-card.type";

import { H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EMPTY_DATA } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * Description: A reusable info card molecule that displays a list of label-value pairs.
 * Supports customizable colors for title, labels, values, and card container via className props.
 * @param {MInfoCardProps} props - Component props.
 * @returns {JSX.Element} - The rendered info card.
 */
export const MInfoCard = ({
  title,
  rows,
  titleClassName = "text-slate-900",
  labelClassName,
  valueClassName = "text-secondary-foreground",
  cardClassName,
}: MInfoCardProps) => {
  return (
    <div className="flex flex-col gap-2">
      <H6 className={titleClassName}>{title}</H6>
      <Card
        className={cn(
          "flex flex-1 flex-col gap-3 rounded-2xl border-0 bg-white p-4",
          cardClassName,
        )}
      >
        {rows.map((row, index) => (
          <div key={row.label}>
            <div className="space-y-1 flex">
              <Subtitle1
                className={cn("font-medium w-[calc(100%-275px)] min-w-[120px]", labelClassName)}
              >
                {row.label}
              </Subtitle1>
              <Subtitle1 className={cn("font-medium", valueClassName)}>
                {row.value ?? EMPTY_DATA}
              </Subtitle1>
            </div>
            {index < rows.length - 1 && <Separator className="mt-3 bg-gray-200" />}
          </div>
        ))}
      </Card>
    </div>
  );
};
