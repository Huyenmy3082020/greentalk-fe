import React from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { useShallow } from "zustand/shallow";

import { MPointAvailableTable } from "./m-point-available-table";
import { MPointSelectedTable } from "./m-point-selected-table";

import type { DemandPointSelect } from "@/types";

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
  const demandType = String(route?.id ?? "");

  // Get Point Favorite In Session Storage
  const { selectedPoints, initScreen, addPoint, removePoint, confirmSelection } =
    usePointSelectStore(
      useShallow((state) => ({
        initScreen: state.initScreen,
        addPoint: state.addPoint,
        removePoint: state.removePoint,
        confirmSelection: state.confirmSelection,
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
      trigger={<AButton>{t("button.pointSelection", { ns: "common" })}</AButton>}
      {...props}
    >
      <div className="flex-1 flex gap-4 flex-col xl:flex-row">
        <MPointSelectedTable
          selectedPoints={selectedPoints}
          onRemovePoint={removePoint}
          isFavorite={isFavorite}
        />
        <MPointAvailableTable
          isSelectDate={isSelectDate}
          demandType={demandType}
          selectedPointIds={selectedPointIds}
          onAddPoint={addPoint}
        />
      </div>
    </ADialog>
  );
};
