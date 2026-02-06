import type { AChartTooltipProps } from "./a-chart.types";

import { Overline } from "@/components/atoms/a-typography";

export const AChartTooltip = ({ title, items, unit }: AChartTooltipProps) => {
  return (
    <div className="rounded-md bg-slate-50 p-2 min-w-[140px] min-h-14 shadow-sm space-y-1">
      <Overline className="text-foreground text-xs">{title}</Overline>
      <div className="bg-gray-200 w-full h-px" />
      <div className="space-y-1">
        {items.map((item) => (
          <div key={item.name} className="flex items-center justify-between gap-2">
            <Overline
              className="text-xs"
              style={{
                color: item.color,
              }}
            >
              {item.name}
            </Overline>
            <Overline className="ml-auto text-foreground text-xs">
              {item.value}
              {unit}
            </Overline>
          </div>
        ))}
      </div>
    </div>
  );
};
