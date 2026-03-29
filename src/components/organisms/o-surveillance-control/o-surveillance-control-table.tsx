import React, { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { createSearchParams, useNavigate, useSearchParams } from "react-router";

import { getSurveillanceControlColumns } from "./o-surveillance-control-columns";
import { PERIOPD_BASE_FLAG, type PeropdBaseFlagType } from "./o-surveillance-control-default";

import type {
  OnCellClickSurveillanceControlRow,
  SurveillanceControlResponse,
  SurveillanceControlRow,
} from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";
import { AButton } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { ROUTES } from "@/lib/configs";
import { notification } from "@/lib/notification";
import { useSurveillanceControlMutations } from "@/services/hooks/use-surveillance-control";

export const OSurveillanceControlTable = ({
  responseData,
  peropdBaseFlag,
  isLoading,
  onCellClick,
  setResponseData,
}: {
  responseData: SurveillanceControlResponse;
  peropdBaseFlag: PeropdBaseFlagType;
  isLoading: boolean;
  onCellClick: OnCellClickSurveillanceControlRow;
  setResponseData: React.Dispatch<React.SetStateAction<SurveillanceControlResponse | undefined>>;
}) => {
  const { t } = useTranslation("surveillance-control");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isRegisterControlSetting, registerControlSettingMutation } =
    useSurveillanceControlMutations();
  const surveillanceType = searchParams.get("suType");
  const handleDirectRoute = () => {
    const urlSurveillanceTermInfo = {
      pid: searchParams.get("pid") ?? "",
      suType: surveillanceType ?? "",
      pgid: searchParams.get("pgid") ?? "",
    };

    navigate({
      pathname: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_TERM_INFO,
      search: createSearchParams(urlSurveillanceTermInfo).toString(),
    });
  };

  const handleExclusion = useCallback(
    (selectedRows: SurveillanceControlRow[]) => {
      if (selectedRows.length === 0) {
        notification.error(t("message.noRowSelected"));
        return;
      }
      for (const row of selectedRows) {
        if (row.isEdit === "0") {
          let noAuthPointName = "";

          outer: for (let li = 0; li < row.ctlPointAuths.length; li++) {
            const level = row.ctlPointAuths[li];
            for (let ti = 0; ti < level.length; ti++) {
              const auths = level[ti].split(",");
              const authIdx = auths.findIndex((a) => a === "0");
              if (authIdx !== -1) {
                const names = row.ctlPointNames[li]?.[ti]?.split(",") ?? [];
                noAuthPointName = names[authIdx] ?? "";
                break outer;
              }
            }
          }

          notification.error(
            t("message.noAuthPoint", {
              periodTime: row.periodTime,
              pointName: noAuthPointName,
            }),
          );
          return;
        }
      }

      // 3. Có quyền → clear dữ liệu
      const levelCount = responseData?.surveillanceType === 1 ? 4 : 2;

      const emptyPair = ["", ""] as [string, string];
      const emptyLevel = Array.from({ length: levelCount }, () => emptyPair) as [string, string][];
      const emptyControls = Array.from(
        { length: levelCount },
        () => [[], []] as [string[], string[]],
      ) as [string[], string[]][];

      const clearRow = (row: SurveillanceControlRow): SurveillanceControlRow => ({
        ...row,
        alertLevelControls: emptyControls,
        // ctlSurveillanceIds: emptyLevel,
        ctlPointIds: emptyLevel,
        ctlPointNames: emptyLevel,
        ctlPointTypes: emptyLevel,
        ctlPointValues: emptyLevel,
        ctlPointRealTypes: emptyLevel,
        ctlPointRealValues: emptyLevel,
        ctlPointUnitNames: emptyLevel,
        ctlPointAuths: emptyLevel,
        ctlKeepTimes: emptyLevel,
        ctlLimitTimes: emptyLevel,
      });

      const selectedPeriodIds = new Set(selectedRows.map((r) => r.periodId));

      const updateList = (list: SurveillanceControlRow[]) =>
        list.map((row) => (selectedPeriodIds.has(row.periodId) ? clearRow(row) : row));

      setResponseData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          workList:
            peropdBaseFlag === PERIOPD_BASE_FLAG.WORK ? updateList(prev.workList) : prev.workList,
          notWorkList:
            peropdBaseFlag === PERIOPD_BASE_FLAG.NOT_WORK
              ? updateList(prev.notWorkList)
              : prev.notWorkList,
        };
      });
    },
    [t, responseData?.surveillanceType, peropdBaseFlag, setResponseData],
  );
  const columns = React.useMemo<ColumnDef<SurveillanceControlRow>[]>(
    () =>
      getSurveillanceControlColumns({
        t,
        onExclusion: handleExclusion,
        onCellClick,
        surveillanceType: Number(surveillanceType),
      }),
    [t, onCellClick, handleExclusion, surveillanceType],
  );
  const tableData = React.useMemo(
    () =>
      (peropdBaseFlag === PERIOPD_BASE_FLAG.WORK
        ? responseData?.workList
        : responseData?.notWorkList) || [],
    [peropdBaseFlag, responseData],
  );

  const { table } = useTable<SurveillanceControlRow>({
    data: tableData,
    columns: columns,
    pageCount: 1,
    getRowId: (row) => String(row.periodId),
    shallow: true,
    clearOnDefault: true,
    enableRowSelection: true,
    throttleMs: Infinity,
    autoResetPageIndex: false,

    queryKeys: {
      sort:
        peropdBaseFlag === PERIOPD_BASE_FLAG.WORK
          ? "surveillance-control-work"
          : "surveillance-control-not-work",
    },
  });
  const handleRegisterControl = async () => {
    try {
      const res = await registerControlSettingMutation(responseData);
      if (res) {
        handleDirectRoute();
      }
    } catch (e) {
      console.log(e);
    }
  };
  const [isOpenModalConfirmExit, setIsOpenModalConfirmExit] = useState(false);
  const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original);
  return (
    <>
      <div className="mt-6">
        <div className="flex justify-end mb-4">
          <AButton
            disabled={!selectedRows?.length}
            type="button"
            variant="outline"
            size="sm"
            className="text-red-500 hover:text-red-500 border-red-500 h-9 "
            onClick={() => handleExclusion(selectedRows)}
          >
            {t("actions.deleteControl")}
          </AButton>
        </div>
        <ATable
          classNames={{
            wrapper:
              "**:data-[slot=table-container]:max-h-[500px] **:data-[slot=table-container]:[overflow-anchor:none] ",
          }}
          table={table}
          isLoading={isLoading}
        />
        <div className="flex gap-4 mt-8 justify-end">
          <AButton
            onClick={() => setIsOpenModalConfirmExit(true)}
            type="button"
            className="w-[154px]"
            variant="outline"
            size="lg"
          >
            {t("common:button.cancel")}
          </AButton>
          <AButton
            onClick={handleRegisterControl}
            loading={isRegisterControlSetting}
            type="button"
            size="lg"
            className="w-[154px]"
          >
            {t("common:button.register")}
          </AButton>
        </div>
      </div>
      <AAlertDialog
        open={isOpenModalConfirmExit}
        onOpenChange={setIsOpenModalConfirmExit}
        title={t("modal-confirm.title")}
        cancelText={t("common:button.cancel")}
        actionText={t("common:button.confirm")}
        description={t("modal-confirm.message")}
        cancelButtonProps={{
          disabled: isLoading,
        }}
        onAction={handleDirectRoute}
        variant="destructive"
      />
    </>
  );
};
