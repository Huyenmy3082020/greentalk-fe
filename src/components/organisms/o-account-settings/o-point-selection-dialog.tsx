"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { ADialog } from "@/components/atoms/a-dialog";
import { APageLoading } from "@/components/atoms/a-loading";
import { Body2, ButtonText, Subtitle1 } from "@/components/atoms/a-typography";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useGetFavoritePointConfig } from "@/services/hooks/use-config-account";
import { type FavoritePointConfig, MenuId } from "@/types";

interface GraphSection {
  id: string;
  labelKey: string;
  points: FavoritePointConfig[];
  showUnit: boolean;
}

interface PointSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm?: (selectedPoints: Record<string, string[]>) => void;
  initialSelectedPoints?: Record<string, string[]>;
}

export const OPointSelectionDialog = ({
  open,
  onOpenChange,
  onConfirm,
  initialSelectedPoints,
}: PointSelectionDialogProps) => {
  const { t } = useTranslation("account");
  const [selectedPoints, setSelectedPoints] = useState<Record<string, string[]>>({});

  // Fetch data using React Query hooks
  const demandGraph30minQuery = useGetFavoritePointConfig(MenuId.DEMAND_30);
  const demandGraph60minQuery = useGetFavoritePointConfig(MenuId.DEMAND_60);
  const managementGraphQuery = useGetFavoritePointConfig(MenuId.PERFORMANCE);
  const trendGraphQuery = useGetFavoritePointConfig(MenuId.TREND);
  const officialDemandQuery = useGetFavoritePointConfig(MenuId.OFFICIAL_DEMAND);

  // Build sections from query results
  const sections: GraphSection[] = [
    {
      id: "demandGraph30min",
      labelKey: "functionSettings.demandGraph30min",
      showUnit: true,
      points: demandGraph30minQuery.data || [],
    },
    {
      id: "demandGraph60min",
      labelKey: "functionSettings.demandGraph60min",
      showUnit: true,
      points: demandGraph60minQuery.data || [],
    },
    {
      id: "managementGraph",
      labelKey: "functionSettings.managementGraph",
      showUnit: false,
      points: managementGraphQuery.data || [],
    },
    {
      id: "officialDemand",
      labelKey: "functionSettings.officialDemand",
      showUnit: false,
      points: officialDemandQuery.data || [],
    },
    {
      id: "trendGraph",
      labelKey: "functionSettings.trendGraph",
      showUnit: false,
      points: trendGraphQuery.data || [],
    },
  ];

  const isLoading =
    demandGraph30minQuery.isLoading ||
    demandGraph60minQuery.isLoading ||
    managementGraphQuery.isLoading ||
    trendGraphQuery.isLoading ||
    officialDemandQuery.isLoading;

  // Sync selectedPoints with initialSelectedPoints or isFavorite from API when dialog opens
  useEffect(() => {
    if (open && !isLoading) {
      if (initialSelectedPoints && Object.keys(initialSelectedPoints).length > 0) {
        // Use initialSelectedPoints from parent if provided
        setSelectedPoints(initialSelectedPoints);
      } else {
        // Fallback to API data
        const initialSelected: Record<string, string[]> = {};
        sections.forEach((section) => {
          initialSelected[section.id] = section.points
            .filter((p) => p.isFavorite)
            .map((p) => String(p.pointId));
        });
        setSelectedPoints(initialSelected);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isLoading, initialSelectedPoints]);

  const handleCheckboxChange = (sectionId: string, pointId: string, checked: boolean) => {
    setSelectedPoints((prev) => {
      const currentSelection = prev[sectionId] || [];
      if (checked) {
        return { ...prev, [sectionId]: [...currentSelection, pointId] };
      }
      return { ...prev, [sectionId]: currentSelection.filter((id) => id !== pointId) };
    });
  };

  const handleConfirm = () => {
    onConfirm?.(selectedPoints);
    onOpenChange(false);
  };

  const handleCancel = () => {
    setSelectedPoints({});
  };

  return (
    <ADialog
      open={open}
      onOpenChange={onOpenChange}
      className="w-full max-w-[1280px] sm:max-w-[1280px]"
      onCancel={handleCancel}
      onConfirm={handleConfirm}
      cancelText={t("pointSelection.cancel", "中止")}
      confirmText={t("pointSelection.confirm", "設定")}
      hideFooter={false}
      footer={
        <div className="flex justify-end gap-4">
          <AButton
            type="button"
            variant="outline"
            className="min-w-32 h-10 border-gray-400 text-gray-400 hover:bg-transparent hover:text-gray-500"
            onClick={() => {
              handleCancel();
              onOpenChange(false);
            }}
          >
            <ButtonText className="text-current">{t("pointSelection.cancel", "中止")}</ButtonText>
          </AButton>

          <AButton
            type="button"
            className={cn(
              "min-w-32 h-10 text-white transition-colors bg-primary hover:bg-primary/90",
            )}
            onClick={handleConfirm}
          >
            <ButtonText className="text-white">{t("pointSelection.confirm", "設定")}</ButtonText>
          </AButton>
        </div>
      }
    >
      {isLoading ? (
        <APageLoading />
      ) : (
        /* Grid layout for sections */
        <div className="flex flex-col gap-6">
          {/* First two sections: Each takes full width */}
          <div className="flex flex-col-2 gap-6">
            {sections.slice(0, 2).map((section) => (
              <PointSection
                key={section.id}
                section={section}
                selectedPoints={selectedPoints[section.id] || []}
                onCheckboxChange={(pointId, checked) =>
                  handleCheckboxChange(section.id, pointId, checked)
                }
                t={t}
              />
            ))}
          </div>

          {/* Remaining sections: Grid with max 3 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sections.slice(2).map((section) => (
              <PointSection
                key={section.id}
                section={section}
                selectedPoints={selectedPoints[section.id] || []}
                onCheckboxChange={(pointId, checked) =>
                  handleCheckboxChange(section.id, pointId, checked)
                }
                t={t}
              />
            ))}
          </div>
        </div>
      )}
    </ADialog>
  );
};

// Sub-component for each point section
interface PointSectionProps {
  section: GraphSection;
  selectedPoints: string[];
  onCheckboxChange: (pointId: string, checked: boolean) => void;
  t: ReturnType<typeof useTranslation>["t"];
}

const PointSection = ({ section, selectedPoints, onCheckboxChange, t }: PointSectionProps) => {
  const hasPoints = section.points.length > 0;

  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Header Title - Outside the table container */}
      <Subtitle1 className="text-foreground font-medium">{t(section.labelKey)}</Subtitle1>

      <div className="flex flex-col border border-gray-200 rounded-lg overflow-hidden bg-white">
        {/* Table header */}
        <div
          className={cn(
            "grid items-center mx-4 mt-4 px-4 py-3 bg-gray-100",
            section.showUnit ? "grid-cols-[30px_80px_1fr_60px]" : "grid-cols-[30px_80px_1fr]",
          )}
        >
          <div className="flex items-center justify-center">
            {/* Empty for checkbox alignment */}
          </div>
          <Body2 className="text-foreground font-medium">
            {t("pointSelection.pointId", "ポイントID")}
          </Body2>
          <Body2 className="text-foreground font-medium">
            {t("pointSelection.pointName", "ポイント名称")}
          </Body2>
          {section.showUnit && (
            <Body2 className="text-foreground font-medium">
              {t("pointSelection.unit", "単位")}
            </Body2>
          )}
        </div>

        {/* Points list */}
        <ScrollArea className="h-40">
          {hasPoints ? (
            <div className="flex flex-col">
              {section.points.map((point) => (
                <div
                  key={point.pointId}
                  className={cn(
                    "grid mx-4 px-4 py-2.5 items-center border-t border-gray-100 first:border-0",
                    section.showUnit
                      ? "grid-cols-[30px_80px_1fr_60px]"
                      : "grid-cols-[30px_80px_1fr]",
                  )}
                >
                  <div className="flex items-center justify-center pr-2">
                    <Checkbox
                      checked={selectedPoints.includes(String(point.pointId))}
                      onCheckedChange={(checked) =>
                        onCheckboxChange(String(point.pointId), checked === true)
                      }
                      className="bg-white"
                    />
                  </div>
                  <Body2 className="text-foreground">{point.pointId}</Body2>
                  <Body2 className="text-foreground truncate">{point.pointName}</Body2>
                  {section.showUnit && point.unitName && (
                    <Body2 className="text-foreground">{point.unitName}</Body2>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <Body2 className="text-muted-foreground italic">
                {t("pointSelection.noPoints", "ポイントがありません。")}
              </Body2>
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
};
