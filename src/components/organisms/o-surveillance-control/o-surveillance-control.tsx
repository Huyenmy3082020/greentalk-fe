import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";

import { PERIOPD_BASE_FLAG, type PeropdBaseFlagType } from "./o-surveillance-control-default";
import { OSurveillanceControlHeader } from "./o-surveillance-control-header";
import { OSurveillanceControlModal } from "./o-surveillance-control-modal";
import { OSurveillanceControlTable } from "./o-surveillance-control-table";

import type {
  OnCellClickSurveillanceControlRow,
  OnRegisterParams,
  SurveillanceControlPoint,
  SurveillanceControlResponse,
  SurveillanceControlRow,
  SurveillanceModalData,
} from "@/types";

import { useSurveillanceControlQuery } from "@/services/hooks/use-surveillance-control";

export const OSurveillanceControl = () => {
  const [searchParams] = useSearchParams();

  const surveillanceControlParams = {
    pid: searchParams.get("pid") ?? "",
    endDD: searchParams.get("endDD") ?? "",
    endMM: searchParams.get("endMM") ?? "",
    startDD: searchParams.get("startDD") ?? "",
    startMM: searchParams.get("startMM") ?? "",
    periodGroupId: searchParams.get("pgid") ?? "",
    periodSurveillanceType: searchParams.get("periodSurveillanceType") ?? "",
    peropdBaseFlag: "1",
    year: searchParams.get("year") ?? "",
  };

  const { t } = useTranslation("surveillance-control");
  const [peropdBaseFlag, setPeropdBaseFlag] = React.useState<PeropdBaseFlagType>(
    PERIOPD_BASE_FLAG.WORK,
  );
  const [responseData, setResponseData] = useState<SurveillanceControlResponse>();
  const [isOpen, setIsOpen] = useState(false);
  const [dataModal, setDataModal] = useState<SurveillanceModalData | null>(null);
  const { data: dataSurveillanceControl } = useSurveillanceControlQuery(
    surveillanceControlParams,
    !!surveillanceControlParams,
  );
  React.useEffect(() => {
    if (dataSurveillanceControl) {
      setResponseData(dataSurveillanceControl);
    }
  }, [dataSurveillanceControl]);

  const onCellClick: OnCellClickSurveillanceControlRow = React.useCallback(
    (row, levelIdx, typeIdx, indexData) => {
      const alertValue = row.alertLevelValue?.[levelIdx]?.[typeIdx];
      if (!alertValue) return;

      const getAlertType = () => {
        if (responseData?.surveillanceType === 1) {
          // 4 mức: 100=軽注意報, 200=重注意報, 300=軽警報, 400=重警報
          const levelNames = [
            "modal.alertLevelName100", // 軽注意報
            "modal.alertLevelName200", // 重注意報
            "modal.alertLevelName300", // 軽警報
            "modal.alertLevelName400", // 重警報
          ];

          return t(`${levelNames[levelIdx]}_${typeIdx}`);
        }

        // surveillanceType == 3
        const levelNames = [
          [t("modal.upperLimitOccurrence"), t("modal.upperLimitRestoration")],
          [t("modal.lowerLimitOccurrence"), t("modal.lowerLimitRestoration")],
        ];
        return levelNames?.[levelIdx]?.[typeIdx];
      };

      const modal_alertTitle =
        typeIdx === 0
          ? t("modal.alertValue") // "発生値"
          : t("modal.alertRestorationValue"); // "復旧値"

      const restoreFlg: "0" | "1" = typeIdx === 0 ? "0" : "1";

      const surveillanceIds = row.ctlSurveillanceIds?.[levelIdx]?.[typeIdx] ?? "";
      const pointIds = row.ctlPointIds?.[levelIdx]?.[typeIdx] ?? "";
      const pointNames = row.ctlPointNames?.[levelIdx]?.[typeIdx] ?? "";
      const pointTypes = row.ctlPointTypes?.[levelIdx]?.[typeIdx] ?? "";
      const pointValues = row.ctlPointValues?.[levelIdx]?.[typeIdx] ?? "";
      const pointRealTypes = row.ctlPointRealTypes?.[levelIdx]?.[typeIdx] ?? "";
      const pointRealValues = row.ctlPointRealValues?.[levelIdx]?.[typeIdx] ?? "";
      const pointUnitNames = row.ctlPointUnitNames?.[levelIdx]?.[typeIdx] ?? "";
      const pointAuths = row.ctlPointAuths?.[levelIdx]?.[typeIdx] ?? "";
      const controlKeepTimes = row.ctlKeepTimes?.[levelIdx]?.[typeIdx] ?? "";
      const controlLimitTimes = row.ctlLimitTimes?.[levelIdx]?.[typeIdx] ?? "";

      const listSurveillanceId = surveillanceIds.split(",");
      const listPointId = pointIds.split(",");
      const listPointName = pointNames.split(",");
      const listPointType = pointTypes.split(",");
      const listPointValue = pointValues.split(",");
      const listPointRealType = pointRealTypes.split(",");
      const listPointRealValue = pointRealValues.split(",");
      const listPointUnitName = pointUnitNames.split(",");
      const listPointAuths = pointAuths.split(",");
      const listControlKeepTimes = controlKeepTimes.split(",");
      const listControlLimitTimes = controlLimitTimes.split(",");

      //  Build currentPoints cho searchTable0
      const currentPoints: SurveillanceControlPoint[] = listPointId
        .filter((id: string) => id !== "")
        .map((_: string, i: number) => ({
          ctlSurveilanceId: listSurveillanceId[i] ?? "",
          ctlPointId: listPointId[i] ?? "",
          ctlPointName: listPointName[i] ?? "",
          ctlPointType: listPointType[i] ?? "",
          ctlPointValue: listPointValue[i] ?? "",
          ctlPointRealType: listPointRealType[i] ?? "",
          ctlPointRealValue: listPointRealValue[i] ?? "",
          ctlPointUnitName: listPointUnitName[i] ?? "",
          ctlPointAuth: (listPointAuths[i] ?? "1") as "0" | "1",
          ctlKeepTime: restoreFlg === "1" ? "" : (listControlKeepTimes[i] ?? ""),
          ctlLimitTime: restoreFlg === "1" ? "" : (listControlLimitTimes[i] ?? ""),
        }));

      setDataModal({
        modal_pointName: responseData?.pointName || "",
        //  surveillanceType
        modal_surveillanceTypeName:
          responseData?.surveillanceType === 1
            ? t("modal.surveillanceTypeName.demand") // "デマンド監視"
            : t("modal.surveillanceTypeName.updown"), // "上下限監視"

        modal_periodBaseLongName:
          responseData?.periodSurveillanceType === "1"
            ? t("modal.periodBaseNormal") // "通常稼働"
            : t("modal.periodBaseSpecial"), // "特別稼働"

        modal_periodTime: row.periodTime,
        modal_alertType: getAlertType(),
        modal_alertTitle: modal_alertTitle,
        modal_alertValue: alertValue,
        modal_parentRowNum: levelIdx,
        modal_parentColNum: typeIdx,
        selectTable: peropdBaseFlag,
        restoreFlg,
        currentPoints,
        modal_rowIndex: indexData,
      });
      setIsOpen(true);
    },
    [
      peropdBaseFlag,
      responseData?.periodSurveillanceType,
      responseData?.pointName,
      responseData?.surveillanceType,
      t,
    ],
  );

  const handleRegister = ({ colNum, rowIndex, points, rowNum, tableFlag }: OnRegisterParams) => {
    const updateList = (list: SurveillanceControlRow[]) =>
      list.map((row, idx) => {
        if (idx !== rowIndex) return row;

        const controlDisplayList =
          points.length === 0 ? [] : points.map((p) => `${p.ctlPointName}…${p.ctlPointValue}`);

        const newControls = row.alertLevelControls.map((level, li) =>
          li !== rowNum
            ? level
            : (level.map((type, ti) => (ti !== colNum ? type : controlDisplayList)) as [
                string[],
                string[],
              ]),
        );

        const join = (arr: string[]) => arr.join(",");

        const updateField = (
          field: [string, string][],
          getter: (p: SurveillanceControlPoint) => string,
        ): [string, string][] =>
          field.map((level, li) =>
            li !== rowNum
              ? level
              : (level.map((type, ti) => (ti !== colNum ? type : join(points.map(getter)))) as [
                  string,
                  string,
                ]),
          );

        return {
          ...row,
          alertLevelControls: newControls,
          ctlPointIds: updateField(row.ctlPointIds, (p) => p.ctlPointId),
          ctlPointNames: updateField(row.ctlPointNames, (p) => p.ctlPointName),
          ctlPointTypes: updateField(row.ctlPointTypes, (p) => p.ctlPointType),
          ctlPointValues: updateField(row.ctlPointValues, (p) => p.ctlPointValue),
          ctlPointRealTypes: updateField(row.ctlPointRealTypes, (p) => p.ctlPointRealType),
          ctlPointRealValues: updateField(row.ctlPointRealValues, (p) => p.ctlPointRealValue),
          ctlPointUnitNames: updateField(row.ctlPointUnitNames, (p) => p.ctlPointUnitName),
          ctlPointAuths: updateField(row.ctlPointAuths, (p) => p.ctlPointAuth),
          ctlKeepTimes: updateField(row.ctlKeepTimes, (p) => p.ctlKeepTime),
          ctlLimitTimes: updateField(row.ctlLimitTimes, (p) => p.ctlLimitTime),
        };
      });
    //  Cập nhật đúng list (work hoặc notWork)
    setResponseData((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        workList: tableFlag === PERIOPD_BASE_FLAG.WORK ? updateList(prev.workList) : prev.workList,
        notWorkList:
          tableFlag === PERIOPD_BASE_FLAG.NOT_WORK
            ? updateList(prev.notWorkList)
            : prev.notWorkList,
      };
    });
  };

  return (
    <div>
      <OSurveillanceControlHeader
        data={responseData as SurveillanceControlResponse}
        peropdBaseFlag={peropdBaseFlag}
        setPeropdBaseFlag={setPeropdBaseFlag}
      />
      <OSurveillanceControlTable
        onCellClick={onCellClick}
        responseData={responseData as SurveillanceControlResponse}
        peropdBaseFlag={peropdBaseFlag}
        isLoading={false}
        setResponseData={setResponseData}
      />

      <OSurveillanceControlModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        modalData={dataModal as SurveillanceModalData}
        onRegister={handleRegister}
      />
    </div>
  );
};
