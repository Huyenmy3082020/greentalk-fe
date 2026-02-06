import React from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { useShallow } from "zustand/shallow";

import { MPointAvailableTable } from "./m-point-available-table";
import { MPointSelectedTable } from "./m-point-selected-table";

import type { DemandPointSelect, MenuIdType } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { ADialog, type ADialogProps } from "@/components/atoms/a-dialog";
import { getRouteByPath } from "@/lib/helpers";
import { cn } from "@/lib/utils";
import { usePointSelectStore } from "@/stores/point-select.store";

type MPointSelectPopupProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  onSelected?: (points: DemandPointSelect[]) => void;
  isFavorite?: boolean;
  isSelectDate?: boolean;
} & ADialogProps;

export const MPointSelectPopup = ({
  open,
  className,
  onOpenChange,
  onSelected,
  isFavorite = false,
  isSelectDate = false,
  ...props
}: MPointSelectPopupProps) => {
  const location = useLocation();
  const { t } = useTranslation("point-select-popup");
  // Get Current Router
  const route = getRouteByPath(location.pathname);
  const demandType = route?.id as MenuIdType;

  // Get Point Favorite In Session Storage
  const { selectedPoints, initScreen, addPoint, removePoint, confirmSelection, addPointsFavorite } =
    usePointSelectStore(
      useShallow((state) => ({
        initScreen: state.initScreen,
        addPoint: state.addPoint,
        removePoint: state.removePoint,
        confirmSelection: state.confirmSelection,
        addPointsFavorite: state.addPointsFavorite,
        selectedPoints: state.selectedPoints,
      })),
    );

  const selectedPointIds = React.useMemo(() => {
    if (selectedPoints.length === 0) return new Set([]);
    return new Set(selectedPoints.map((p) => p.pointId));
  }, [selectedPoints]);

  const handleConfirm = () => {
    confirmSelection();
    onSelected?.(selectedPoints);
    onOpenChange?.(false);
  };

  React.useEffect(() => {
    if (!demandType) return;
    initScreen(demandType);
  }, [open, demandType, initScreen]);

  return (
    <ADialog
      open={open}
      title={t("title")}
      onOpenChange={onOpenChange}
      onConfirm={handleConfirm}
      confirmText={t("selectionFinished")}
      className={cn(
        "max-w-[calc(100%-32px)] sm:max-w-[min(90vw,1214px)] max-h-[calc(100vh-32px)] overflow-auto min-h-[566px] flex flex-col",
        className,
      )}
      trigger={<AButton className="w-fit">{t("button.pointSelection", { ns: "common" })}</AButton>}
      {...props}
    >
      <div className="flex-1 flex gap-4 flex-col xl:flex-row">
        <MPointSelectedTable
          demandType={demandType}
          selectedPoints={selectedPoints}
          onRemovePoint={removePoint}
          onAddPointsFavorite={addPointsFavorite}
          isFavorite={isFavorite}
        />
        <MPointAvailableTable
          demandType={demandType}
          isSelectDate={isSelectDate}
          onAddPoint={addPoint}
          selectedPointIds={selectedPointIds}
        />
      </div>
    </ADialog>
  );
};
