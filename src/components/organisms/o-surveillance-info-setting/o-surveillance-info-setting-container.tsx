import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { createSearchParams, useNavigate } from "react-router";
import { useShallow } from "zustand/react/shallow";

import { parseScheduleListToRows } from "./o-surveillance-info-setting-parser";
import { messageField } from "./o-surveillance-info-setting-schema";

import {
  buildSavePayload,
  OAnalogSettingPanel,
  OAnalogSettingTable,
  OCycleSettingPanel,
  OCycleSettingTable,
  ODemandSettingPanel,
  ODemandSettingTable,
  OScheduleSettingPanel,
  OScheduleSettingTable,
  OSurveillanceInfoSettingActions,
  OSurveillanceInfoSettingClock,
  OSurveillanceInfoSettingDaySelector,
} from ".";

import { AAlertDialog } from "@/components/atoms/a-alert-dialog";
import { APageLoading } from "@/components/atoms/a-loading";
import { ROUTES } from "@/lib/configs";
// import { notification } from "@/lib/notification";
import {
  useSurveillanceInfoSettingMutations,
  useSurveillanceInfoSettingQuery,
} from "@/services/hooks/use-surveillance-info-setting";
import {
  useSurveillanceInfoSettingStore,
  getUnworkDays,
} from "@/stores/surveillance-info-setting.store";
import { useSurveillanceTermStore } from "@/stores/surveillance-term.store";
import {
  SurveillancePointType,
  type SurveillancePointTypeType,
  type GetInfoSettingParams,
  type DemandRow,
  type ScheduleRow,
  type AnalogRow,
  type CycleRow,
  type ScheduleItem,
  type SurveillanceRow,
} from "@/types";

type Props = {
  queryParams: GetInfoSettingParams;
};

export const OSurveillanceInfoSettingContainer = ({ queryParams }: Props) => {
  const { data, isLoading, refetch } = useSurveillanceInfoSettingQuery(queryParams);
  const setRows = useSurveillanceInfoSettingStore((s) => s.setRows);
  const resetStore = useSurveillanceInfoSettingStore((s) => s.resetStore);

  const { t } = useTranslation("surveillance-info-setting");
  const { saveInfoSettingMutation, isSaveInfoSetting } = useSurveillanceInfoSettingMutations({
    successMessage: t("save.success"),
    errorMessage: t("save.error"),
  });
  const [showEmptyConfirm, setShowEmptyConfirm] = useState(false);

  const workRows = useSurveillanceInfoSettingStore((s) => s.workRows);
  const unworkRows = useSurveillanceInfoSettingStore((s) => s.unworkRows);
  const activeTab = useSurveillanceInfoSettingStore((s) => s.activeTab);
  const workDays = useSurveillanceInfoSettingStore((s) => s.workDays);
  const selectedRowIds = useSurveillanceInfoSettingStore((s) => s.selectedRowIds);
  const globalMessages = useSurveillanceInfoSettingStore(
    useShallow((s) => ({
      demandMessageNoteLevelLight: s.demandMessageNoteLevelLight,
      demandMessageNoteLevelHeavy: s.demandMessageNoteLevelHeavy,
      demandMessageAlertLevelLight: s.demandMessageAlertLevelLight,
      demandMessageAlertLevelHeavy: s.demandMessageAlertLevelHeavy,
      analogMessageAlertUpper: s.analogMessageAlertUpper,
      analogMessageAlertLower: s.analogMessageAlertLower,
    })),
  );
  const unworkDays = getUnworkDays(workDays);

  const setWorkDays = useSurveillanceInfoSettingStore((s) => s.setWorkDays);
  const setWorkRows = useSurveillanceInfoSettingStore((s) => s.setWorkRows);
  const setUnworkRows = useSurveillanceInfoSettingStore((s) => s.setUnworkRows);
  const setDemandMessages = useSurveillanceInfoSettingStore((s) => s.setDemandMessages);
  const setAnalogMessages = useSurveillanceInfoSettingStore((s) => s.setAnalogMessages);
  const setActiveTab = useSurveillanceInfoSettingStore((s) => s.setActiveTab);

  const { basicInfo } = useSurveillanceTermStore(
    useShallow((state) => ({
      basicInfo: state.basicInfo,
    })),
  );

  const navigate = useNavigate();

  useEffect(() => {
    if (data?.surveillancePointType !== undefined) {
      const typeNum = Number(data.surveillancePointType);

      const pType = String(queryParams.periodSurveillanceType || data.periodSurveillanceType);

      let parsedWorkRows: SurveillanceRow[] = [];
      let parsedUnworkRows: SurveillanceRow[] = [];

      if (pType === "1") {
        parsedWorkRows = parseScheduleListToRows(
          data.workScheduleList,
          typeNum,
          data.wordingSelectCyclePatternList,
        );
        parsedUnworkRows = parseScheduleListToRows(
          data.unworkScheduleList || (data.unworkScheduleCheck as unknown as ScheduleItem[]),
          typeNum,
          data.wordingSelectCyclePatternList,
        );
      } else if (pType === "2") {
        parsedUnworkRows = parseScheduleListToRows(
          data.unworkScheduleList || (data.unworkScheduleCheck as unknown as ScheduleItem[]),
          typeNum,
          data.wordingSelectCyclePatternList,
        );
      } else {
        parsedWorkRows = parseScheduleListToRows(
          data.unworkScheduleList,
          typeNum,
          data.wordingSelectCyclePatternList,
        );
      }

      setWorkRows(parsedWorkRows);
      setUnworkRows(parsedUnworkRows);

      if (data.workWeek && data.workWeek.length > 0) {
        setWorkDays(data.workWeek.map(Number));
      }
      setDemandMessages({
        noteLevelLight: data.demandMessageNoteLevelLight || "",
        noteLevelHeavy: data.demandMessageNoteLevelHeavy || "",
        alertLevelLight: data.demandMessageAlertLevelLight || "",
        alertLevelHeavy: data.demandMessageAlertLevelHeavy || "",
      });
      setAnalogMessages({
        alertUpper: data.analogMessageAlertUpper || "",
        alertLower: data.analogMessageAlertLower || "",
      });

      if (
        String(queryParams.periodSurveillanceType) === "2" ||
        String(data.periodSurveillanceType) === "2"
      ) {
        setActiveTab("unwork");
      }
    }
    return () => {
      resetStore();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, setRows, resetStore]);

  if (isLoading) {
    return (
      <div className="w-full flex-1 flex justify-center items-center min-h-0">
        <APageLoading />
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const proceedSave = async () => {
    if (!data) return;

    try {
      const payload = buildSavePayload({
        data,
        workRows,
        unworkRows,
        workDays,
        unworkDays,
        globalMessages,
        queryParams,
        basicInfo,
      });

      await saveInfoSettingMutation(payload);
      handleCancel();
    } catch (error) {
      console.error("error", error);
      setShowEmptyConfirm(false);
      void refetch();
    }
  };

  const handleSave = () => {
    if (!data) return;
    const allRows = [...workRows, ...unworkRows];

    if (allRows.length === 0) {
      setShowEmptyConfirm(true);
      return;
    }

    const msgSchema = messageField(t);
    const store = useSurveillanceInfoSettingStore.getState();

    let invalidMessageError = "";

    if (surveillancePointTypeNum === SurveillancePointType.DEMAND) {
      const msgs = [
        store.demandMessageNoteLevelLight,
        store.demandMessageNoteLevelHeavy,
        store.demandMessageAlertLevelLight,
        store.demandMessageAlertLevelHeavy,
        store.analogMessageAlertLower,
        store.analogMessageAlertUpper,
      ];
      for (const msg of msgs) {
        const res = msgSchema.safeParse(msg);
        if (!res.success) {
          invalidMessageError = res.error.issues[0]?.message || t("validation.generalInformation");
          break;
        }
      }
    } else if (surveillancePointTypeNum === SurveillancePointType.ANALOG) {
      const msgs = [store.analogMessageAlertUpper, store.analogMessageAlertLower];
      for (const msg of msgs) {
        const res = msgSchema.safeParse(msg);
        if (!res.success) {
          invalidMessageError = res.error.issues[0]?.message || t("validation.generalInformation");
          break;
        }
      }
    }

    if (invalidMessageError) {
      // validate so sánh cho ngưỡng trên dưới
      // notification.warning(invalidMessageError);
      return;
    }

    console.warn("VALIDATE:", {
      invalidMessageError,
    });

    proceedSave();
  };

  const handleCancel = () => {
    navigate({
      pathname: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_TERM_INFO,
      search: createSearchParams({
        pid: String(queryParams.pointId),
        suType: String(queryParams.surveillanceType ?? data?.surveillancePointType ?? ""),
        ...(queryParams.periodGroupId && { pgid: String(queryParams.periodGroupId) }),
      }).toString(),
    });
  };

  const { surveillancePointType, pointType } = data;
  const surveillancePointTypeNum = Number(surveillancePointType);

  const renderTableByType = () => {
    switch (surveillancePointTypeNum) {
      case SurveillancePointType.DEMAND:
        return <ODemandSettingTable valueUnit={data.wordingValueUnit || ""} />;
      case SurveillancePointType.ANALOG:
        return <OAnalogSettingTable />;
      case SurveillancePointType.SCHEDULE:
        return (
          <OScheduleSettingTable
            pointType={pointType}
            valueUnit={data.wordingValueUnit || ""}
            cyclePatternList={data.wordingSelectAoEnumList ?? []}
          />
        );
      case SurveillancePointType.CYCLE:
        return (
          <OCycleSettingTable
            pointType={pointType}
            cyclePatternList={data.wordingSelectCyclePatternList ?? []}
          />
        );
      default:
        return null;
    }
  };

  const renderPanelByType = () => {
    const activeRows = activeTab === "work" ? workRows : unworkRows;
    const selectedRowId = selectedRowIds.length === 1 ? selectedRowIds[0] : null;
    const selectedRow = selectedRowId ? activeRows.find((r) => r.id === selectedRowId) : null;

    switch (surveillancePointTypeNum) {
      case SurveillancePointType.DEMAND:
        return (
          <ODemandSettingPanel
            valueUnit={data.wordingValueUnit || ""}
            selectedRow={selectedRow as DemandRow | null}
            initialMessages={{
              noteLightMessage: data.demandMessageNoteLevelLight || "",
              noteHeavyMessage: data.demandMessageNoteLevelHeavy || "",
              alertLightMessage: data.demandMessageAlertLevelLight || "",
              alertHeavyMessage: data.demandMessageAlertLevelHeavy || "",
            }}
          />
        );
      case SurveillancePointType.ANALOG:
        return (
          <OAnalogSettingPanel
            selectedRow={selectedRow as AnalogRow | null}
            initialMessages={{
              upperLimitMessage: data.analogMessageAlertUpper || "",
              lowerLimitMessage: data.analogMessageAlertLower || "",
            }}
          />
        );
      case SurveillancePointType.SCHEDULE:
        return (
          <OScheduleSettingPanel
            pointType={pointType}
            valueUnit={data.wordingValueUnit || ""}
            cyclePatternList={data.wordingSelectAoEnumList ?? []}
            selectedRow={selectedRow as ScheduleRow | null}
          />
        );
      case SurveillancePointType.CYCLE:
        return (
          <OCycleSettingPanel
            pointType={pointType}
            valueUnit={data.wordingValueUnit || ""}
            cyclePatternList={data.wordingSelectCyclePatternList ?? []}
            enumOptions={data.wordingSelectAoEnumList ?? []}
            selectedRow={selectedRow as CycleRow | null}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col h-full p-6 gap-y-6 rounded-lg">
      <div className="w-full flex-1 flex flex-col 2xl:flex-row min-h-0 gap-y-4 2xl:gap-y-0 gap-x-6">
        <>
          <div className="flex-1 min-w-0 p-4 gap-y-4 flex flex-col bg-white rounded-xl">
            {/* radio and date */}
            <OSurveillanceInfoSettingDaySelector
              periodSurveillanceType={
                data.periodSurveillanceType || queryParams.periodSurveillanceType
              }
            />
            {/* Pie chart */}
            <OSurveillanceInfoSettingClock
              surveillancePointType={surveillancePointTypeNum as SurveillancePointTypeType}
              pointType={pointType}
            />
            {/* Table */}
            {renderTableByType()}
          </div>
          <div className="w-full 2xl:w-[500px] shrink-0 flex flex-col justify-between">
            {/* Panel */}
            {renderPanelByType()}
            {/* Button */}
            <OSurveillanceInfoSettingActions
              handleSave={handleSave}
              handleCancel={handleCancel}
              isLoading={isSaveInfoSetting}
            />
          </div>
        </>
      </div>

      <AAlertDialog
        open={showEmptyConfirm}
        onOpenChange={setShowEmptyConfirm}
        // title={t("confirm.emptyTable.title", "確認")}
        description={t(
          "confirm.emptyTable.message",
          "監視期間の設定がないため、通常期間として登録されません。　宜しいですか？",
        )}
        cancelText={t("button.cancel")}
        actionText={t("button.register")}
        onAction={proceedSave}
        isLoading={isSaveInfoSetting}
      />

      {/* <AAlertDialog
        open={blockerBack.state === "blocked"}
        title={t("message.notRegistered")}
        cancelText={t("button.cancel", { ns: "common" })}
        actionText={t("button.confirm", { ns: "common" })}
        onAction={() => {
          clearBasicInfo();
          blockerBack?.proceed?.();
        }}
        onCancel={() => blockerBack?.reset?.()}
      /> */}
    </div>
  );
};
