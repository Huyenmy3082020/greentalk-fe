"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import type { FavoritePointConfig } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { ADialog } from "@/components/atoms/a-dialog";
import { APageLoading } from "@/components/atoms/a-loading";
import { Body2, ButtonText, Subtitle1 } from "@/components/atoms/a-typography";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  MAX_SELECTED_POINTS_DEMAND30,
  MAX_SELECTED_POINTS_DEMAND60,
  MAX_SELECTED_POINTS_MANAGEMENT,
  MAX_SELECTED_POINTS_OFFICIAL,
  MAX_SELECTED_POINTS_TREND,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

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
  sectionsData: Record<string, FavoritePointConfig[]>;
  isLoading?: boolean;
}

export const OPointSelectionDialog = ({
  open,
  onOpenChange,
  onConfirm,
  initialSelectedPoints,
  sectionsData,
  isLoading = false,
}: PointSelectionDialogProps) => {
  const { t } = useTranslation("account");
  const [selectedPoints, setSelectedPoints] = useState<Record<string, string[]>>({});

  // Build sections from query results
  // Build sections from props data
  const sections: GraphSection[] = [
    {
      id: "demandGraph30min",
      labelKey: "functionSettings.demandGraph30min",
      showUnit: true,
      points: sectionsData.demandGraph30min || [],
    },
    {
      id: "demandGraph60min",
      labelKey: "functionSettings.demandGraph60min",
      showUnit: true,
      points: sectionsData.demandGraph60min || [],
    },
    {
      id: "managementGraph",
      labelKey: "functionSettings.managementGraph",
      showUnit: false,
      points: sectionsData.managementGraph || [],
    },
    {
      id: "officialDemand",
      labelKey: "functionSettings.officialDemand",
      showUnit: false,
      points: sectionsData.officialDemand || [],
    },
    {
      id: "trendGraph",
      labelKey: "functionSettings.trendGraph",
      showUnit: false,
      points: sectionsData.trendGraph || [],
    },
  ];

  // Sync selectedPoints with initialSelectedPoints or isFavorite from API when dialog opens
  useEffect(() => {
    if (open && !isLoading) {
      if (initialSelectedPoints) {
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

  /**
   * Handle checkbox change event
   * Includes validation for:
   * 1. Quantity limit (Trend: 8, Others: 5)
   * 2. Unit consistency (Demand 30/60 must have same unit)
   *
   * @param sectionId - The ID of the graph section
   * @param pointId - The ID of the point
   * @param checked - The new checked state
   */
  const handleCheckboxChange = (sectionId: string, pointId: string, checked: boolean) => {
    if (checked) {
      const currentSelection = selectedPoints[sectionId] || [];

      // Check for quantity limit
      if (sectionId === "trendGraph") {
        if (currentSelection.length >= MAX_SELECTED_POINTS_TREND) {
          return;
        }
      } else if (sectionId === "demandGraph30min") {
        if (currentSelection.length >= MAX_SELECTED_POINTS_DEMAND30) {
          return;
        }
      } else if (sectionId === "demandGraph60min") {
        if (currentSelection.length >= MAX_SELECTED_POINTS_DEMAND60) {
          return;
        }
      } else if (sectionId === "officialDemand") {
        if (currentSelection.length >= MAX_SELECTED_POINTS_OFFICIAL) {
          return;
        }
      } else if (sectionId === "managementGraph") {
        if (currentSelection.length >= MAX_SELECTED_POINTS_MANAGEMENT) {
          return;
        }
      }

      if (
        (sectionId === "demandGraph30min" || sectionId === "demandGraph60min") &&
        currentSelection.length > 0
      ) {
        const sectionPoints = sectionsData[sectionId] || [];
        const newPoint = sectionPoints.find((p) => String(p.pointId) === pointId);
        const firstSelectedId = currentSelection[0];
        const firstSelectedPoint = sectionPoints.find((p) => String(p.pointId) === firstSelectedId);

        if (newPoint && firstSelectedPoint && newPoint.unitName !== firstSelectedPoint.unitName) {
          return;
        }
      }
    }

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
    if (initialSelectedPoints) {
      setSelectedPoints(initialSelectedPoints);
    } else {
      // Fallback to defaults from sectionsData if no initial state passed
      const initialSelected: Record<string, string[]> = {};
      sections.forEach((section) => {
        initialSelected[section.id] = section.points
          .filter((p) => p.isFavorite)
          .map((p) => String(p.pointId));
      });
      setSelectedPoints(initialSelected);
    }
  };

  return (
    <ADialog
      open={open}
      onOpenChange={onOpenChange}
      className="w-full max-w-[90vw] sm:max-w-[640px] md:max-w-[900px] lg:max-w-[1100px] xl:max-w-[1280px] max-h-[85vh] overflow-y-auto"
      onCancel={handleCancel}
      onConfirm={handleConfirm}
      cancelText={t("pointSelection.cancel", "中止")}
      confirmText={t("pointSelection.confirm", "設定")}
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
          <div className="flex flex-col lg:flex-row gap-6">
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
