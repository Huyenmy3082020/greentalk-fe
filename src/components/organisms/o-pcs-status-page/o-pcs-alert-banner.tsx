import type { HoveredBit } from "@/types";

import { Content1 } from "@/components/atoms/a-typography";
import { cn } from "@/lib/utils";

interface AlertBannerProps {
  hoveredBit: HoveredBit | null;
}

export function AlertBanner({ hoveredBit }: AlertBannerProps) {
  return (
    <div
      className={cn(
        "mb-3 w-full  rounded-md border  h-[50px] flex justify-center items-center ",
        hoveredBit?.colorBg,
      )}
    >
      <Content1> {hoveredBit?.name}</Content1>
    </div>
  );
}
