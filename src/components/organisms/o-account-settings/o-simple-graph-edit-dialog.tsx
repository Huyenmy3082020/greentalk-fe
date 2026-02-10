"use client";

import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";

import type { FavoritePointConfig } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { ADialog } from "@/components/atoms/a-dialog";
import { APageLoading } from "@/components/atoms/a-loading";
import { Body2, ButtonText } from "@/components/atoms/a-typography";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MAX_SELECTED_POINTS_OFFICIAL } from "@/lib/constants";

interface SimpleGraphEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm?: (selectedPoints: string[]) => void;
  initialSelectedPoints?: string[];
  points: FavoritePointConfig[];
  isLoading?: boolean;
}

export const OSimpleGraphEditDialog = ({
  open,
  onOpenChange,
  onConfirm,
  initialSelectedPoints,
  points,
  isLoading = false,
}: SimpleGraphEditDialogProps) => {
  const { t } = useTranslation("account");
  const [selectedPoints, setSelectedPoints] = React.useState<string[]>([]);

  // Initialize selected points from props
  useEffect(() => {
    if (open && !isLoading) {
      if (initialSelectedPoints) {
        // Use initialSelectedPoints from parent if provided (even if empty)
        setSelectedPoints(initialSelectedPoints);
      } else {
        // Fallback to points data from parent
        const initialSelected = points.filter((p) => p.isFavorite).map((p) => String(p.pointId));
        setSelectedPoints(initialSelected);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isLoading, initialSelectedPoints]);

  const handleCheckboxChange = (pointId: string, checked: boolean) => {
    setSelectedPoints((prev) => {
      if (checked) {
        if (prev.length >= MAX_SELECTED_POINTS_OFFICIAL) {
          return prev;
        }
        return [...prev, pointId];
      }
      return prev.filter((id) => id !== pointId);
    });
  };

  const handleConfirm = () => {
    onConfirm?.(selectedPoints);
    onOpenChange(false);
  };

  const handleCancel = () => {
    // Reset to initial state passed from parent
    if (initialSelectedPoints) {
      setSelectedPoints(initialSelectedPoints);
    } else {
      const initialSelected = points.filter((p) => p.isFavorite).map((p) => String(p.pointId));
      setSelectedPoints(initialSelected);
    }
  };

  return (
    <ADialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("functionSettings.simpleGraph", "簡易グラフ")}
      className="w-full md:w-[720px] md:max-w-[720px]"
      onCancel={handleCancel}
      onConfirm={handleConfirm}
      cancelText={t("pointSelection.cancel", "中止")}
      confirmText={t("pointSelection.confirm", "設定")}
      footer={
        <div className="flex justify-end gap-3">
          <AButton
            type="button"
            variant="outline"
            className="w-[90px] h-10 border-gray-400 text-gray-400 hover:bg-transparent hover:text-gray-500"
            onClick={() => {
              handleCancel();
              onOpenChange(false);
            }}
          >
            <ButtonText className="text-current">{t("pointSelection.cancel", "中止")}</ButtonText>
          </AButton>

          <AButton
            type="button"
            className="w-[90px] h-10 bg-primary hover:bg-primary/90 text-white"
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
        /* Table Container */
        <div className="flex flex-col border border-gray-200 rounded-lg overflow-hidden bg-white">
          {/* Table header */}
          <div className="grid grid-cols-[48px_120px_1fr] items-center px-4 py-3 bg-[#F2F2F2] border-b border-gray-200 mx-4 mt-4 rounded-lg">
            <div className="flex items-center justify-center">
              {/* Empty for checkbox alignment */}
            </div>
            <Body2 className="text-foreground font-medium">
              {t("pointSelection.pointId", "ポイントID")}
            </Body2>
            <Body2 className="text-foreground font-medium">
              {t("pointSelection.pointName", "ポイント名称")}
            </Body2>
          </div>

          {/* Points list */}
          <ScrollArea className="h-64">
            <div className="flex flex-col">
              {points.map((point) => (
                <div
                  key={point.pointId}
                  className="grid grid-cols-[48px_120px_1fr] px-4 py-2.5 items-center border-t border-gray-100 first:border-0 hover:bg-gray-50"
                >
                  <div className="flex items-center justify-center">
                    <Checkbox
                      checked={selectedPoints.includes(String(point.pointId))}
                      onCheckedChange={(checked) =>
                        handleCheckboxChange(String(point.pointId), checked === true)
                      }
                      className="bg-white"
                    />
                  </div>
                  <Body2 className="text-foreground">{point.pointId}</Body2>
                  <Body2 className="text-foreground truncate">{point.pointName}</Body2>
                </div>
              ))}
              {points.length === 0 && (
                <div className="flex items-center justify-center py-8">
                  <Body2 className="text-muted-foreground italic">
                    {t("pointSelection.noPoints", "ポイントがありません。")}
                  </Body2>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      )}
    </ADialog>
  );
};
