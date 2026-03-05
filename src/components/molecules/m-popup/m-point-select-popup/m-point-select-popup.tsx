import React from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { useShallow } from "zustand/shallow";

import { MPointAvailableTable } from "./m-point-available-table";
import { MPointSelectedTable } from "./m-point-selected-table";

import type { DemandPointSelect, MenuIdType, SortPointType } from "@/types";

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
  maxPointSelected: number;
  isCheckUnit?: boolean; // true: display unit columns and check duplicate unit
  disabled?: boolean;
  sortType?: SortPointType;
} & ADialogProps;

export const MPointSelectPopup = ({
  open,
  className,
  onOpenChange,
  onSelected,
  isFavorite = false,
  isSelectDate = false,
  isCheckUnit,
  maxPointSelected = 0,
  disabled,
  sortType = "string",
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

  const handleConfirm = () => {
    onOpenChange?.(false);
    React.startTransition(() => {
      confirmSelection();
      onSelected?.(selectedPoints);
    });
  };

  React.useEffect(() => {
    if (!demandType || typeof initScreen !== "function") return;
    initScreen(demandType);
  }, [open, demandType, initScreen]);

  return (
    <ADialog
      open={open}
      title={t("title")}
      onOpenChange={onOpenChange}
      onConfirm={handleConfirm}
      onCancel={() => onOpenChange?.(false)}
      confirmText={t("selectionFinished")}
      showCancelButton={false}
      className={cn(
        "max-w-[calc(100%-32px)] sm:max-w-[min(90vw,1214px)] max-h-[calc(100vh-32px)] overflow-auto min-h-[566px] flex flex-col",
        className,
      )}
      trigger={
        <AButton className="w-fit" disabled={disabled}>
          {t("button.pointSelection", { ns: "common" })}
        </AButton>
      }
      {...props}
    >
      <div className="flex-1 flex gap-4 flex-col xl:flex-row">
        <MPointSelectedTable
          demandType={demandType}
          selectedPoints={selectedPoints}
          onRemovePoint={removePoint}
          onAddPointsFavorite={addPointsFavorite}
          isFavorite={isFavorite}
          isCheckUnit={!!isCheckUnit}
          isSelectDate={isSelectDate}
        />
        <MPointAvailableTable
          demandType={demandType}
          isSelectDate={isSelectDate}
          onAddPoint={addPoint}
          maxPointSelected={maxPointSelected}
          isCheckUnit={isCheckUnit}
          sortType={sortType}
        />
      </div>
    </ADialog>
  );
};
