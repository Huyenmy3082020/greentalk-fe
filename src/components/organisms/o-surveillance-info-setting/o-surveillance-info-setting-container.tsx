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
import { notification } from "@/lib/notification";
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

  const { t } = useTranslation(["surveillance-info-setting", "surveillance-term"]);
  const { saveInfoSettingMutation, isSaveInfoSetting } = useSurveillanceInfoSettingMutations({
    successMessage: t("save.success"),
    errorMessage: t("save.error"),
  });
  const [showEmptyConfirm, setShowEmptyConfirm] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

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

  const syncStoreWithData = () => {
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
  };

  useEffect(() => {
    syncStoreWithData();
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

      const res = await saveInfoSettingMutation(payload);

      const apiPgid = res.data;
      const finalPgid =
        typeof apiPgid === "string" || typeof apiPgid === "number" ? String(apiPgid) : null;

      navigate({
        pathname: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_TERM_INFO,
        search: createSearchParams({
          pid: String(queryParams.pointId),
          suType: String(queryParams.surveillanceType ?? data?.surveillancePointType ?? ""),
          ...(finalPgid ? { pgid: String(finalPgid) } : {}),
        }).toString(),
      });
    } catch (error) {
      console.error("error", error);
      setShowEmptyConfirm(false);
      syncStoreWithData();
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

    const store = useSurveillanceInfoSettingStore.getState();

    let invalidMessageError = "";
    const newFormErrors: Record<string, string> = {};

    if (surveillancePointTypeNum === SurveillancePointType.DEMAND) {
      const demandMessages = [
        {
          field: "noteLightMessage",
          val: store.demandMessageNoteLevelLight,
          triggerKey: "noteLightTrigger",
          restoreKey: "noteLightRestore",
          name: `${t("table.demand.noteLight")} ${t("table.demand.triggerRestoreValue")}`,
          label: t("panel.demand.noteLight"),
        },
        {
          field: "noteHeavyMessage",
          val: store.demandMessageNoteLevelHeavy,
          triggerKey: "noteHeavyTrigger",
          restoreKey: "noteHeavyRestore",
          name: `${t("table.demand.noteHeavy")} ${t("table.demand.triggerRestoreValue")}`,
          label: t("panel.demand.noteHeavy"),
        },
        {
          field: "alertLightMessage",
          val: store.demandMessageAlertLevelLight,
          triggerKey: "alertLightTrigger",
          restoreKey: "alertLightRestore",
          name: `${t("table.demand.alertLight")} ${t("table.demand.triggerRestoreValue")}`,
          label: t("panel.demand.alertLight"),
        },
        {
          field: "alertHeavyMessage",
          val: store.demandMessageAlertLevelHeavy,
          triggerKey: "alertHeavyTrigger",
          restoreKey: "alertHeavyRestore",
          name: `${t("table.demand.alertHeavy")} ${t("table.demand.triggerRestoreValue")}`,
          label: t("panel.demand.alertHeavy"),
        },
      ];

      for (const msg of demandMessages) {
        /** Scan table: check if any row has trigger OR restore for this alert level */
        const isRequired = allRows.some((r) => {
          const dr = r as DemandRow;
          return dr[msg.triggerKey as keyof DemandRow] || dr[msg.restoreKey as keyof DemandRow];
        });

        if (isRequired) {
          if (!msg.val) {
            let errKey = "validation.submit.demandMessageRequiredNoteLight";
            if (msg.field === "noteHeavyMessage")
              errKey = "validation.submit.demandMessageRequiredNoteHeavy";
            else if (msg.field === "alertLightMessage")
              errKey = "validation.submit.demandMessageRequiredAlertLight";
            else if (msg.field === "alertHeavyMessage")
              errKey = "validation.submit.demandMessageRequiredAlertHeavy";

            const err = t(errKey);
            newFormErrors[msg.field] = err;
            if (!invalidMessageError) invalidMessageError = err;
          } else {
            const res = messageField(t, msg.label).safeParse(msg.val);
            if (!res.success) {
              const fieldError = res.error.issues[0]?.message || t("validation.generalInformation");
              newFormErrors[msg.field] = fieldError;
              if (!invalidMessageError) invalidMessageError = fieldError;
            }
          }
        }
      }
    } else if (surveillancePointTypeNum === SurveillancePointType.ANALOG) {
      const analogMessages = [
        {
          field: "upperLimitMessage",
          val: store.analogMessageAlertUpper,
          triggerKey: "upperLimitTrigger",
          restoreKey: "upperLimitRestore",
          name: `${t("table.analog.upperLimitTrigger")}, ${t("table.analog.upperLimitRestore")}`,
          label: t("panel.analog.upperLimitMessage"),
        },
        {
          field: "lowerLimitMessage",
          val: store.analogMessageAlertLower,
          triggerKey: "lowerLimitTrigger",
          restoreKey: "lowerLimitRestore",
          name: `${t("table.analog.lowerLimitTrigger")}, ${t("table.analog.lowerLimitRestore")}`,
          label: t("panel.analog.lowerLimitMessage"),
        },
      ];
      for (const msg of analogMessages) {
        /** Scan table: check if any row has trigger OR restore for this limit */
        const isRequired = allRows.some((r) => {
          const ar = r as AnalogRow;
          return ar[msg.triggerKey as keyof AnalogRow] || ar[msg.restoreKey as keyof AnalogRow];
        });

        if (isRequired) {
          if (!msg.val) {
            const errKey =
              msg.field === "upperLimitMessage"
                ? "validation.submit.analogMessageRequiredUpper"
                : "validation.submit.analogMessageRequiredLower";
            const err = t(errKey);
            newFormErrors[msg.field] = err;
            if (!invalidMessageError) invalidMessageError = err;
          } else {
            const res = messageField(t, msg.label).safeParse(msg.val);
            if (!res.success) {
              const fieldError = res.error.issues[0]?.message || t("validation.generalInformation");
              newFormErrors[msg.field] = fieldError;
              if (!invalidMessageError) invalidMessageError = fieldError;
            }
          }
        }
      }
    }

    setFormErrors(newFormErrors);

    if (Object.keys(newFormErrors).length > 0) {
      if (invalidMessageError) {
        notification.warning(invalidMessageError);
      }
      setTimeout(() => {
        const firstErrorId = Object.keys(newFormErrors)[0];
        if (firstErrorId) {
          const el = document.getElementById(firstErrorId);
          if (el) el.focus();
        }
      }, 0);
      return;
    }

    proceedSave();
  };

  const handleCancel = () => {
    navigate({
      pathname: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_TERM_INFO,
      search: createSearchParams({
        pid: String(queryParams.pointId),
        suType: String(queryParams.surveillanceType ?? ""),
        ...(queryParams.periodGroupId ? { pgid: String(queryParams.periodGroupId) } : {}),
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
        return <OAnalogSettingTable valueUnit={data.wordingValueUnit || ""} />;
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
            enumOptions={data.wordingSelectAoEnumList ?? []}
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
            externalErrors={formErrors}
          />
        );
      case SurveillancePointType.ANALOG:
        return (
          <OAnalogSettingPanel
            valueUnit={data.wordingValueUnit || ""}
            selectedRow={selectedRow as AnalogRow | null}
            initialMessages={{
              upperLimitMessage: data.analogMessageAlertUpper || "",
              lowerLimitMessage: data.analogMessageAlertLower || "",
            }}
            externalErrors={formErrors}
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
    <div className="w-full flex-1 flex flex-col h-full py-6 gap-y-6 rounded-lg">
      <div className="w-full flex-1 flex flex-col 2xl:flex-row min-h-0 gap-y-4 2xl:gap-y-0 gap-x-6">
        <>
          <div className="flex-1 min-w-0 min-h-fit p-4 gap-y-4 flex flex-col bg-white rounded-xl">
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
        title={t("surveillance-info-setting:confirm.emptyTable.notRegistered")}
        cancelText={t("button.cancel", { ns: "common" })}
        actionText={t("button.confirm", { ns: "common" })}
        onAction={proceedSave}
        isLoading={isSaveInfoSetting}
        onCancel={() => setShowEmptyConfirm(false)}
      />
    </div>
  );
};
