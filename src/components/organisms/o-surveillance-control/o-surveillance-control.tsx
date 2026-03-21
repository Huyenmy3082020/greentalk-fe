import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";

import { PERIOPD_BASE_FLAG, type PeropdBaseFlagType } from "./o-surveillance-control-default";
import { OSurveillanceControlHeader } from "./o-surveillance-control-header";
import { OSurveillanceControlModal } from "./o-surveillance-control-modal";
import { OSurveillanceControlTable } from "./o-surveillance-control-table";

import type {
  OnCellClickSurveillanceControlRow,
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
  console.log("dataSurveillanceControl", dataSurveillanceControl);
  React.useEffect(() => {
    if (dataSurveillanceControl) {
      setResponseData(dataSurveillanceControl);
    }
  }, [dataSurveillanceControl]);

  const onCellClick: OnCellClickSurveillanceControlRow = (row, levelIdx, typeIdx) => {
    // ---- Kiểm tra giá trị null (tương đương check TEXT_DASH trong JS) ----
    const alertValue = row.alertLevelValue?.[levelIdx]?.[typeIdx];
    if (!alertValue) return;

    // ---- setModalAlertType() ----
    // columnLongTitleC04~C11 trong JSP

    const getAlertType = () => {
      if (responseData?.surveillanceType === 1) {
        // 4 mức: 100=軽注意報, 200=重注意報, 300=軽警報, 400=重警報
        const levelNames = [
          t("modal.alertLevelName100"), // 軽注意報
          t("modal.alertLevelName200"), // 重注意報
          t("modal.alertLevelName300"), // 軽警報
          t("modal.alertLevelName400"), // 重警報
        ];
        const typeName =
          typeIdx === 0
            ? t("modal.occurrence") // 発生
            : t("modal.restoration"); // 復旧

        return `${levelNames[levelIdx]}${typeName}`;
        // → "軽注意報発生", "上限復旧" ...
      }

      // surveillanceType == 3
      const levelNames = [
        t("modal.upperLimit"), // 上限
        t("modal.lowerLimit"), // 下限
      ];
      const typeName =
        typeIdx === 0
          ? t("modal.occurrence") // 発生
          : t("modal.restoration"); // 復旧

      return `${levelNames[levelIdx]}${typeName}`;
      // → "上限発生", "下限復旧" ...
    };

    // ---- setModalAlertValue() ----
    // columnValueNameC04~C11 trong JSP
    const modal_alertTitle =
      typeIdx === 0
        ? t("modal.alertValue") // "発生値"
        : t("modal.alertRestorationValue"); // "復旧値"

    // ---- restoreFlg ----
    // hdn_1_RestoreFlg_100_0 → typeIdx==0 thì "0", typeIdx==1 thì "1"
    const restoreFlg: "0" | "1" = typeIdx === 0 ? "0" : "1";

    // ---- selectSurveillance() — parse comma-separated strings ----
    // Tên biến giữ nguyên như JS cũ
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

    // ---- Parse comma-separated → array (tương đương split(',') trong JS) ----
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

    // ---- Build currentPoints cho searchTable0 ----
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
      // ---- 監視種別 — map từ surveillanceType ----
      modal_surveillanceTypeName:
        responseData?.surveillanceType === 1
          ? t("modal.demandSurveillance") // "デマンド監視"
          : t("modal.limitSurveillance"), // "上下限監視"

      // ---- 期間種別 — map từ periodSurveillanceType ----
      modal_periodBaseLongName:
        responseData?.periodSurveillanceType === "1"
          ? t("modal.periodBaseNormal") // "通常稼働"
          : responseData?.periodSurveillanceType === "2"
            ? t("modal.periodBaseSpecial") // "特別稼働"
            : t("modal.periodBaseTerm"), // "期間指定"
      modal_periodTime: row.periodTime,
      modal_alertType: getAlertType(),
      modal_alertTitle: modal_alertTitle,
      modal_alertValue: alertValue,
      modal_parentRowNum: levelIdx,
      modal_parentColNum: typeIdx,
      selectTable: peropdBaseFlag,
      restoreFlg,
      currentPoints,
    });
    setIsOpen(true);
  };

  const handleRegister = (
    points: SurveillanceControlPoint[],
    rowNum: number, // modal_parentRowNum = levelIdx
    colNum: number, // modal_parentColNum = typeIdx
    tableFlag: PeropdBaseFlagType, // selectTable
  ) => {
    const updateList = (list: SurveillanceControlRow[]) =>
      list.map((row, idx) => {
        // Chỉ cập nhật đúng hàng được click
        if (idx !== rowNum) return row;

        // ---- Build display string cho alertLevelControls ----
        // Tương đương JS: pointNames + "…" + pointValues
        const controlDisplayList =
          points.length === 0
            ? ["なし"]
            : points.map((p) => `${p.ctlPointName}…${p.ctlPointValue}`);

        // ---- Cập nhật alertLevelControls[levelIdx][typeIdx] ----
        const newControls = row.alertLevelControls.map((level, li) =>
          li !== rowNum
            ? level
            : (level.map((type, ti) => (ti !== colNum ? type : controlDisplayList)) as [
                string[],
                string[],
              ]),
        );

        // ---- Cập nhật hidden fields (comma-separated) ----
        const join = (arr: string[]) => arr.join(",");

        const newCtlSurveillanceIds = row.ctlSurveillanceIds.map((level, li) =>
          li !== rowNum
            ? level
            : (level.map((type, ti) =>
                ti !== colNum ? type : join(points.map((p) => p.ctlSurveilanceId)),
              ) as [string, string]),
        );

        const newCtlPointIds = row.ctlPointIds.map((level, li) =>
          li !== rowNum
            ? level
            : (level.map((type, ti) =>
                ti !== colNum ? type : join(points.map((p) => p.ctlPointId)),
              ) as [string, string]),
        );

        const newCtlPointNames = row.ctlPointNames.map((level, li) =>
          li !== rowNum
            ? level
            : (level.map((type, ti) =>
                ti !== colNum ? type : join(points.map((p) => p.ctlPointName)),
              ) as [string, string]),
        );

        const newCtlPointTypes = row.ctlPointTypes.map((level, li) =>
          li !== rowNum
            ? level
            : (level.map((type, ti) =>
                ti !== colNum ? type : join(points.map((p) => p.ctlPointType)),
              ) as [string, string]),
        );

        const newCtlPointValues = row.ctlPointValues.map((level, li) =>
          li !== rowNum
            ? level
            : (level.map((type, ti) =>
                ti !== colNum ? type : join(points.map((p) => p.ctlPointValue)),
              ) as [string, string]),
        );

        const newCtlPointRealTypes = row.ctlPointRealTypes.map((level, li) =>
          li !== rowNum
            ? level
            : (level.map((type, ti) =>
                ti !== colNum ? type : join(points.map((p) => p.ctlPointRealType)),
              ) as [string, string]),
        );

        const newCtlPointRealValues = row.ctlPointRealValues.map((level, li) =>
          li !== rowNum
            ? level
            : (level.map((type, ti) =>
                ti !== colNum ? type : join(points.map((p) => p.ctlPointRealValue)),
              ) as [string, string]),
        );

        const newCtlPointUnitNames = row.ctlPointUnitNames.map((level, li) =>
          li !== rowNum
            ? level
            : (level.map((type, ti) =>
                ti !== colNum ? type : join(points.map((p) => p.ctlPointUnitName)),
              ) as [string, string]),
        );

        const newCtlPointAuths = row.ctlPointAuths.map((level, li) =>
          li !== rowNum
            ? level
            : (level.map((type, ti) =>
                ti !== colNum ? type : join(points.map((p) => p.ctlPointAuth)),
              ) as [string, string]),
        );

        const newCtlKeepTimes = row.ctlKeepTimes.map((level, li) =>
          li !== rowNum
            ? level
            : (level.map((type, ti) =>
                ti !== colNum ? type : join(points.map((p) => p.ctlKeepTime)),
              ) as [string, string]),
        );

        const newCtlLimitTimes = row.ctlLimitTimes.map((level, li) =>
          li !== rowNum
            ? level
            : (level.map((type, ti) =>
                ti !== colNum ? type : join(points.map((p) => p.ctlLimitTime)),
              ) as [string, string]),
        );

        return {
          ...row,
          alertLevelControls: newControls,
          ctlSurveillanceIds: newCtlSurveillanceIds,
          ctlPointIds: newCtlPointIds,
          ctlPointNames: newCtlPointNames,
          ctlPointTypes: newCtlPointTypes,
          ctlPointValues: newCtlPointValues,
          ctlPointRealTypes: newCtlPointRealTypes,
          ctlPointRealValues: newCtlPointRealValues,
          ctlPointUnitNames: newCtlPointUnitNames,
          ctlPointAuths: newCtlPointAuths,
          ctlKeepTimes: newCtlKeepTimes,
          ctlLimitTimes: newCtlLimitTimes,
        };
      });

    // ---- Cập nhật đúng list (work hoặc notWork) ----
    setResponseData((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        workList: tableFlag === "1" ? updateList(prev.workList) : prev.workList,
        notWorkList: tableFlag === "0" ? updateList(prev.notWorkList) : prev.notWorkList,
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
