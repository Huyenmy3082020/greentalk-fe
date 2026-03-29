import { useTranslation } from "react-i18next";

import { getTabBadge } from "./o-pcs-status-helper";

import { Subtitle2 } from "@/components/atoms/a-typography";
import { cn } from "@/lib/utils";
import { TabBadgeValue, type NormalizedPoint, type PcsStatusMap } from "@/types";

interface OPcsTabBarProps {
  tabNames: string[];
  activeTab: string | null;
  pcsData: Record<string, NormalizedPoint[]>;
  statusMap: PcsStatusMap;
  onTabChange: (tabName: string) => void;
}

export function OPcsTabBar({
  tabNames,
  activeTab,
  pcsData,
  statusMap,
  onTabChange,
}: OPcsTabBarProps) {
  const { t } = useTranslation("pcs-status");
  const renderDot = (badge: string) => {
    const color =
      badge === TabBadgeValue.ERROR
        ? "bg-alarm-4"
        : badge === TabBadgeValue.ALERT
          ? "bg-yellow-400"
          : "bg-transparent";

    return <span className={cn("size-2 shrink-0 rounded-full", color)} />;
  };
  return (
    <div className="  flex justify-end mb-2 mt-4  ">
      <div className="border-b flex  border-gray-200 pb-2  overflow-x-auto">
        {tabNames.map((name, index) => {
          const isActive = activeTab === name;
          const badge = getTabBadge(pcsData[name] ?? [], statusMap) || "";
          return (
            <div
              key={name}
              onClick={() => onTabChange(name)}
              className={cn(
                " flex cursor-pointer items-center gap-1.5 whitespace-nowrap px-4 py-2 text-slate-400  border-b-2 transition-colors",
                isActive && " font-semibold text-foreground border-b-foreground ",

                isActive && badge === TabBadgeValue.ERROR && "text-alarm-4 border-b-alarm-4 ",
                isActive && badge === TabBadgeValue.ALERT && "text-yellow-400 border-b-yellow-400",
              )}
            >
              {renderDot(badge)}
              <Subtitle2>
                {index === 0 ? t("tab_label_main") : t("tab_label", { index: index + 1 })}
              </Subtitle2>
            </div>
          );
        })}
      </div>
    </div>
  );
}
