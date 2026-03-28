import { useTranslation } from "react-i18next";

import type { HoveredBit } from "@/types";

import { Content1 } from "@/components/atoms/a-typography";
import { cn } from "@/lib/utils";

interface AlertBannerProps {
  hoveredBit: HoveredBit | null;
}

export function AlertBanner({ hoveredBit }: AlertBannerProps) {
  const { t } = useTranslation("pcs-status");
  return (
    <div
      className={cn(
        "mb-3 w-full  rounded-md border  h-[50px] flex justify-center items-center ",
        hoveredBit?.colorBg,
      )}
    >
      <Content1> {hoveredBit?.name ?? t("banner.default")}</Content1>
    </div>
  );
}
