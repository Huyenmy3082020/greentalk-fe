// o-surveillance-control-modal.tsx
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { OModalControlInfo } from "./o-modal-control-info";
import { OModalControlInput } from "./o-modal-control-input";
import { OModalCurrentPoints } from "./o-modal-current-points";
import { OModalSearchPoints } from "./o-modal-search-points";
import { OModalSearchPointsTable } from "./o-modal-search-points-table";
import { POINT_TYPE } from "./o-surveillance-control-default";

import type {
  ListAoEnum,
  OnRegisterParams,
  SearchPoint,
  SurveillanceControlPoint,
  SurveillanceModalData,
} from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { ADialog } from "@/components/atoms/a-dialog";
import { H6 } from "@/components/atoms/a-typography";
import { notification } from "@/lib/notification";
import { useSurveillanceControlMutations } from "@/services/hooks/use-surveillance-control";

interface OSurveillanceControlModalProps {
  isOpen: boolean;
  modalData: SurveillanceModalData | null;
  onOpenChange: React.Dispatch<React.SetStateAction<boolean>>;
  onRegister?: (params: OnRegisterParams) => void;
}

export const OSurveillanceControlModal = ({
  isOpen,
  modalData,
  onOpenChange,
  onRegister,
}: OSurveillanceControlModalProps) => {
  const { t } = useTranslation("surveillance-control");

  const [currentPoints, setCurrentPoints] = useState<SurveillanceControlPoint[]>([]);
  const [searchPoints, setSearchPoints] = useState<SearchPoint[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<string>("");
  const [selectedSearchPoint, setSelectedSearchPoint] = useState<SearchPoint | null>(null);
  const [aoValue, setAoValue] = useState<string>("");
  const [doValue, setDoValue] = useState<string>("");
  const [aoEnumValue, setAoEnumValue] = useState<string>("");
  const [aoEnumList, setAoEnumList] = useState<ListAoEnum>([]);
  const [selectedKeepTime, setSelectedKeepTime] = useState<string>("");
  const [selectedLimitTime, setSelectedLimitTime] = useState<string>("");
  const [checkedPointIds, setCheckedPointIds] = useState<string[]>([]);
  const [isAllChecked, setIsAllChecked] = useState<boolean>(false);
  const { isLoadingGetListPoint, getListPointMutation, getListAoEnumPoint } =
    useSurveillanceControlMutations();

  React.useEffect(() => {
    if (modalData) {
      setCurrentPoints(
        modalData.currentPoints?.sort((a, b) => Number(a?.ctlPointId) - Number(b?.ctlPointId)) ||
          [],
      );
      setSearchPoints([]);
      setSelectedSearchPoint(null);
      setCheckedPointIds([]);
      setIsAllChecked(false);
      setAoValue("");
      setDoValue("");
      setAoEnumValue("");
      setSelectedKeepTime("");
      setSelectedLimitTime("");
      setSelectedGroup("");
    }
  }, [modalData]);

  if (!modalData) return null;

  const isRestoreFlg = modalData.restoreFlg === "1";

  const handleSearch = async () => {
    try {
      const res = await getListPointMutation(selectedGroup);
      if (res) {
        setSearchPoints(res);
      }
    } catch (e) {
      console.log(e);
    }
  };

  const handleSelectSearchPoint = async (point: SearchPoint) => {
    setSelectedSearchPoint(point);
    setAoValue("");
    setDoValue("");
    setAoEnumValue("");
    setSelectedKeepTime("");
    setSelectedLimitTime("");
    if (point.pointTypeNum === POINT_TYPE.AO_ENUM) {
      const res = await getListAoEnumPoint(point.pointId);
      if (res.length) {
        setAoEnumList(res);
        setAoEnumValue(res?.[0]);
      }
    }
  };

  const handleAdd = (newPoint: SurveillanceControlPoint) => {
    setCurrentPoints((prev) =>
      [...prev, newPoint].sort((a, b) => Number(a?.ctlPointId) - Number(b?.ctlPointId)),
    );
    setSelectedSearchPoint(null);
    setAoValue("");
    setDoValue("");
    setAoEnumValue("");
    setSelectedKeepTime("");
    setSelectedLimitTime("");
  };

  const handleDelete = () => {
    if (currentPoints.length === 0) {
      notification.error(t("message.noControl"));
      return;
    }
    if (checkedPointIds.length === 0) {
      notification.error(t("message.noRowSelected"));
      return;
    }
    setCurrentPoints((prev) => prev.filter((p) => !checkedPointIds.includes(p.ctlPointId)));
    setCheckedPointIds([]);
    setSelectedSearchPoint(null);
    setIsAllChecked(false);
  };

  const handleCheckAll = (checked: boolean) => {
    setIsAllChecked(checked);
    setCheckedPointIds(
      checked ? currentPoints.filter((p) => p.ctlPointAuth !== "0").map((p) => p.ctlPointId) : [],
    );
  };

  const handleCheckPoint = (pointId: string, checked: boolean) =>
    setCheckedPointIds((prev) =>
      checked ? [...prev, pointId] : prev.filter((id) => id !== pointId),
    );
  const handleRegister = () => {
    onRegister?.({
      points: currentPoints,
      rowNum: modalData.modal_parentRowNum,
      colNum: modalData.modal_parentColNum,
      tableFlag: modalData.selectTable,
      rowIndex: modalData.modal_rowIndex,
    });
    onOpenChange(false);
  };

  return (
    <ADialog
      className=" min-w-[90vw] max-w-[90vw] gap-4 "
      open={isOpen}
      onOpenChange={onOpenChange}
      header={<></>}
      footer={<></>}
    >
      <div className="flex flex-col gap-6 min-w-0">
        <div className="flex gap-6 max-xl:flex-col">
          <div className=" w-full  xl:w-[35%] flex flex-col">
            <H6 className=" mb-4">{t("modal.selectionTargetTitle")}</H6>
            <OModalControlInfo modalData={modalData} />
          </div>

          <div className=" w-full xl:w-[65%] flex flex-col">
            <H6 className=" mb-4">{t("modal.selectionSurveillanceTitle")}</H6>
            <OModalCurrentPoints
              currentPoints={currentPoints}
              isRestoreFlg={isRestoreFlg}
              checkedPointIds={checkedPointIds}
              isAllChecked={isAllChecked}
              onCheckAll={handleCheckAll}
              onCheckPoint={handleCheckPoint}
              onDelete={handleDelete}
            />
          </div>
        </div>

        <div className="">
          <H6 className=" mb-3">{t("modal.selectionPointTitle")}</H6>
          <div className=" p-4 border  rounded-2xl ">
            <OModalSearchPoints
              selectedGroup={selectedGroup}
              onGroupChange={setSelectedGroup}
              onSearch={handleSearch}
            />
            <div className="flex mt-4 xl:mt-8  gap-4  max-xl:flex-col ">
              <div className="w-full xl:w-[60%] min-w-0 ">
                <OModalSearchPointsTable
                  isLoading={isLoadingGetListPoint}
                  selectedSearchPoint={selectedSearchPoint}
                  onSelectPoint={handleSelectSearchPoint}
                  searchPoints={searchPoints?.filter(
                    (p) => !currentPoints.some((cp) => String(cp.ctlPointId) === String(p.pointId)),
                  )}
                />
              </div>

              <div className="w-full xl:w-[40%] ">
                <OModalControlInput
                  selectedSearchPoint={selectedSearchPoint as SearchPoint}
                  isRestoreFlg={isRestoreFlg}
                  currentPointsCount={currentPoints.length}
                  aoValue={aoValue}
                  doValue={doValue}
                  aoEnumValue={aoEnumValue}
                  aoEnumList={aoEnumList}
                  selectedKeepTime={selectedKeepTime}
                  selectedLimitTime={selectedLimitTime}
                  onAoValueChange={setAoValue}
                  onDoValueChange={setDoValue}
                  onAoEnumValueChange={setAoEnumValue}
                  onKeepTimeChange={setSelectedKeepTime}
                  onLimitTimeChange={setSelectedLimitTime}
                  onAdd={handleAdd}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pt-4  border-t flex justify-end gap-3">
        <AButton variant="outline" className="w-[154px]" onClick={() => onOpenChange(false)}>
          {t("common:button.cancel")}
        </AButton>
        <AButton className="w-[154px]" onClick={handleRegister}>
          {t("common:button.register")}
        </AButton>
      </div>
    </ADialog>
  );
};
