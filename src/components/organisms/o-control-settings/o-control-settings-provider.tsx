import React from "react";
import { useTranslation } from "react-i18next";

import {
  buildExecutionPayload,
  computeOverallResult,
  validateBeforeExecute,
} from "./o-control-settings.helper";

import { EMPTY_DATA } from "@/lib/constants";
import { notification } from "@/lib/notification";
import {
  useControlSettingExecutionMutation,
  usePointControlSettingsMutation,
} from "@/services/hooks";
import {
  ControlSettingsModeValue,
  type ControlSettingSearchParams,
  type ControlSettingsMode,
  type OverallResultStatus,
  type PointControlSettings,
} from "@/types";

// ─────────────────────────────────────────────────────────────
// Context value type
// ─────────────────────────────────────────────────────────────

interface ControlSettingsContextValue {
  // Mode
  mode: ControlSettingsMode;
  handleModeChange: (mode: ControlSettingsMode) => void;

  // Search State
  isSearching: boolean;
  searchState: ControlSettingSearchParams;
  handleSearchStateChange: (state: ControlSettingSearchParams) => void;
  handleSearch: () => Promise<void>;
  appliedSearch: ControlSettingSearchParams;

  // Batch inputs
  batchAoValue: string;
  setBatchAoValue: React.Dispatch<React.SetStateAction<string>>;
  batchDoValue: string;
  setBatchDoValue: React.Dispatch<React.SetStateAction<string>>;

  // Table
  dataTable: PointControlSettings[];
  settingValues: Record<string, string>;
  handleSettingValueChange: (pointId: string, value: string) => void;

  // Validation errors
  fieldErrors: Record<string, string>;
  clearFieldError: (pointId: string) => void;

  // Execution
  isExecuting: boolean;
  overallResult: string;
  overallResultStatus: OverallResultStatus;
  handleExecuteControl: (checkedRows: PointControlSettings[]) => Promise<void>;
}

// ─────────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────────

const ControlSettingsContext = React.createContext<ControlSettingsContextValue | null>(null);

// ─────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────

export const ControlSettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const { t } = useTranslation("control-settings");

  // ── Mode ───────────────────────────────────────────────────
  const [mode, setMode] = React.useState<ControlSettingsMode>(ControlSettingsModeValue.BATCH);

  // ── Search state ───────────────────────────────────────────
  const [appliedSearch, setAppliedSearch] = React.useState<ControlSettingSearchParams>({
    groupId: "",
    pointType: "",
    pointTypeName: "",
    unitId: "",
    unitName: "",
  });
  const [searchState, setSearchState] = React.useState<ControlSettingSearchParams>({
    groupId: "",
    pointType: "",
    pointTypeName: "",
    unitId: "",
    unitName: "",
  });

  // ── Batch input values ─────────────────────────────────────
  const [batchAoValue, setBatchAoValue] = React.useState("");
  const [batchDoValue, setBatchDoValue] = React.useState("");

  // ── Table state ────────────────────────────────────────────
  const [dataTable, setDataTable] = React.useState<PointControlSettings[]>([]);
  const [settingValues, setSettingValues] = React.useState<Record<string, string>>({});

  // ── Validation errors ──────────────────────────────────────
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  // ── Execution result ───────────────────────────────────────
  const [overallResult, setOverallResult] = React.useState("");
  const [overallResultStatus, setOverallResultStatus] = React.useState<OverallResultStatus>("");

  // ── Queries ────────────────────────────────────────────────
  const { mutateAsync: searchMutate, isPending: isSearching } = usePointControlSettingsMutation();

  const { mutateAsync: controlExecution, isPending: isExecuting } =
    useControlSettingExecutionMutation();

  // ── Handlers: mode & filter ────────────────────────────────

  const handleModeChange = React.useCallback(
    (newMode: ControlSettingsMode) => {
      if (isExecuting) return;
      setMode(newMode);
      setFieldErrors({});
    },
    [isExecuting],
  );

  const handleSearchStateChange = React.useCallback(
    (newFilter: ControlSettingSearchParams) => {
      if (isExecuting) return;
      setSearchState(newFilter);
    },
    [isExecuting],
  );

  const handleSettingValueChange = React.useCallback((pointId: string, value: string) => {
    setSettingValues((prev) => ({ ...prev, [pointId]: value }));
  }, []);

  const clearFieldError = React.useCallback((pointId: string) => {
    setFieldErrors((prev) => {
      if (!prev[pointId]) return prev;
      const next = { ...prev };
      delete next[pointId];
      return next;
    });
  }, []);

  const hasManuallySearched = React.useRef(false);

  // ── Search ─────────────────────────────────────────────────

  const handleSearch = React.useCallback(async () => {
    hasManuallySearched.current = true;
    // Reset all table state on new search
    setSettingValues({});
    setFieldErrors({});
    setOverallResult("");
    setOverallResultStatus("");
    setBatchAoValue("");
    setBatchDoValue("");
    setAppliedSearch(searchState);

    const pointType =
      !searchState?.pointType || searchState?.pointType === EMPTY_DATA
        ? ""
        : searchState?.pointType;

    await searchMutate(
      {
        pointType,
        groupId: searchState?.groupId,
        unitId: searchState?.unitId,
      },
      {
        onSuccess: (data) => {
          setDataTable(data);
        },
      },
    );
  }, [searchState, searchMutate]);

  React.useEffect(() => {
    if (!hasManuallySearched.current && searchState.unitName) {
      setAppliedSearch((prev) => {
        return { ...prev, unitName: searchState.unitName };
      });

      hasManuallySearched.current = true;
    }
  }, [searchState]);

  // ── Execute Control (2-phase) ──────────────────────────────

  const handleExecuteControl = React.useCallback(
    async (checkedRows: PointControlSettings[]) => {
      // ── Step 1: Client validation ──────────────────────────
      const validation = validateBeforeExecute(
        { mode, checkedRows, settingValues, batchAoValue },
        t,
      );

      if (!validation.isValid) {
        if (Object.keys(validation.fieldErrors).length > 0) {
          setFieldErrors(validation.fieldErrors);
        }
        if (validation.globalError) {
          notification.error(validation.globalError);
        }
        return;
      }

      // ── Prepare batch data ─────────────────────────────────
      const batchData = {
        pointTypeName: searchState.pointTypeName ?? "",
        batchAoValue,
        batchDoValue,
        batchUnitName: searchState.unitName ?? "",
      };

      // ── Lock UI ────────────────────────────────────────────
      setFieldErrors({});
      setOverallResult(t("msg.executing"));
      setOverallResultStatus("");

      try {
        // ── Step 3: Phase 2 — write to PLC ─────────────────
        const writePayload = buildExecutionPayload({
          execMode: "write",
          mode,
          checkedRows,
          settingValues,
          batchData,
        });
        const writeResult = await controlExecution(writePayload);

        // ── Step 4: Update table với kết quả ───────────────
        const resultMap = new Map(writeResult.map((r) => [String(r.pointId), r]));

        const updatedRows = dataTable.map((row) => {
          const res = resultMap.get(row.pointId);
          if (!res) return row;
          return {
            ...row,
            result: res.controlResult, // "0" | "1"
            detail: res.pointDetail,
          };
        });

        setDataTable(updatedRows);

        // ── Step 5: Tính overall result ────────────────────
        const checkedUpdated = updatedRows.filter((r) =>
          checkedRows.some((c) => c.pointId === r.pointId),
        );
        const overall = computeOverallResult(checkedUpdated);
        const text =
          overall.status === ""
            ? ""
            : overall.status === "success"
              ? t("toolbar.allSuccess", { count: overall.successCount, total: overall.total })
              : overall.status === "failure"
                ? t("toolbar.allFailed", { count: 0, total: overall.total })
                : t("toolbar.partialSuccess", {
                    count: overall.successCount,
                    total: overall.total,
                  });

        setOverallResult(text);
        setOverallResultStatus(overall.status);

        // Highlight input lỗi từ write response
        const failedWrites = writeResult.filter((r) => r.controlResult === "0");
        if (failedWrites.length > 0) {
          const writeErrors: Record<string, string> = {};
          for (const r of failedWrites) {
            writeErrors[String(r.pointId)] = t("msg.writeFailed");
          }
          setFieldErrors(writeErrors);
        }
      } catch {
        setOverallResult("");
        setOverallResultStatus("");
      }
    },
    [mode, batchAoValue, batchDoValue, searchState, settingValues, dataTable, controlExecution, t],
  );
  // ── Context value ──────────────────────────────────────────

  const value = React.useMemo<ControlSettingsContextValue>(
    () => ({
      mode,
      handleModeChange,
      appliedSearch,
      searchState,
      isSearching,
      handleSearchStateChange,
      handleSearch,
      batchAoValue,
      setBatchAoValue,
      batchDoValue,
      setBatchDoValue,
      dataTable,
      settingValues,
      handleSettingValueChange,
      fieldErrors,
      clearFieldError,
      isExecuting,
      overallResult,
      overallResultStatus,
      handleExecuteControl,
    }),
    [
      mode,
      handleModeChange,
      appliedSearch,
      searchState,
      isSearching,
      handleSearchStateChange,
      handleSearch,
      batchAoValue,
      batchDoValue,
      dataTable,
      settingValues,
      handleSettingValueChange,
      fieldErrors,
      clearFieldError,
      isExecuting,
      overallResult,
      overallResultStatus,
      handleExecuteControl,
    ],
  );

  return (
    <ControlSettingsContext.Provider value={value}>{children}</ControlSettingsContext.Provider>
  );
};

// ─────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────

export const useControlSettingsContext = () => {
  const context = React.useContext(ControlSettingsContext);
  if (!context) {
    throw new Error("useControlSettingsContext must be used within ControlSettingsProvider");
  }
  return context;
};
