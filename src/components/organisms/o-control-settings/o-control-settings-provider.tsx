import React from "react";
import { FormProvider } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  createControlSettingsSchema,
  type ControlSettingsFormValues,
} from "./o-control-settings-schema";
import { buildExecutionPayload, computeOverallResult } from "./o-control-settings.helper";

import { useI18nForm } from "@/hooks";
import { EMPTY_DATA } from "@/lib/constants";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";
import {
  useControlSettingExecutionMutation,
  usePointControlSettingsMutation,
} from "@/services/hooks";
import {
  ControlSettingsModeValue,
  type ControlSettingSearchParams,
  type ControlSettingsMode,
  type OverallResultType,
  type PointControlSettings,
} from "@/types";

interface ControlSettingsContextValue {
  mode: ControlSettingsMode;
  handleModeChange: (mode: ControlSettingsMode) => void;

  isSearching: boolean;
  searchState: ControlSettingSearchParams;
  handleSearchStateChange: (state: ControlSettingSearchParams) => void;
  handleSearch: () => Promise<void>;
  appliedSearch: ControlSettingSearchParams;

  dataTable: PointControlSettings[];

  clearFieldError: (pointId: string) => void;

  isExecuting: boolean;
  overallResult?: OverallResultType;
  handleExecuteControl: () => void;
}

const ControlSettingsContext = React.createContext<ControlSettingsContextValue | null>(null);

export const ControlSettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const { t } = useTranslation("control-settings");

  const form = useI18nForm<ControlSettingsFormValues>({
    schema: createControlSettingsSchema(t),
    defaultValues: {
      mode: ControlSettingsModeValue.BATCH,
      batchAoValue: "",
      batchDoValue: "",
      selectedPoints: [],
    },
    mode: "onChange",
  });

  const mode = form.watch("mode");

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

  const [dataTable, setDataTable] = React.useState<PointControlSettings[]>([]);
  const [overallResult, setOverallResult] = React.useState<OverallResultType | undefined>();
  // ── Queries ────────────────────────────────────────────────
  const { mutateAsync: searchMutate, isPending: isSearching } = usePointControlSettingsMutation();
  const { mutateAsync: controlExecution, isPending: isExecuting } =
    useControlSettingExecutionMutation();
  const hasManuallySearched = React.useRef(false);

  // ── Handlers ───────────────────────────────────────────────

  const handleModeChange = React.useCallback(
    (newMode: ControlSettingsMode) => {
      if (isExecuting) return;
      const currentSelected = form.getValues("selectedPoints");

      if (newMode === ControlSettingsModeValue.BATCH) {
        form.unregister("settingValues" as any);
        form.reset({
          mode: ControlSettingsModeValue.BATCH,
          batchAoValue: "",
          batchDoValue: "",
          selectedPoints: currentSelected,
        });
      } else {
        form.reset({
          mode: ControlSettingsModeValue.INDIVIDUAL,
          settingValues: {},
          selectedPoints: currentSelected,
        });
      }
    },
    [isExecuting, form],
  );

  const handleSearchStateChange = React.useCallback(
    (newFilter: ControlSettingSearchParams) => {
      if (isExecuting) return;
      setSearchState(newFilter);
    },
    [isExecuting],
  );

  const clearFieldError = React.useCallback(
    (pointId: string) => {
      form.clearErrors(`settingValues.${pointId}` as any);
    },
    [form],
  );
  const handleSearch = React.useCallback(async () => {
    hasManuallySearched.current = true;
    const currentMode = form.getValues("mode");
    form.reset(
      currentMode === ControlSettingsModeValue.BATCH
        ? {
            mode: ControlSettingsModeValue.BATCH,
            batchAoValue: "",
            batchDoValue: "",
            selectedPoints: [],
          }
        : { mode: ControlSettingsModeValue.INDIVIDUAL, settingValues: {}, selectedPoints: [] },
    );

    setDataTable([]);
    setOverallResult(undefined);
    setAppliedSearch(searchState);

    const pointType =
      !searchState?.pointType || searchState?.pointType === EMPTY_DATA
        ? ""
        : searchState?.pointType;

    await searchMutate(
      { pointType, groupId: searchState?.groupId, unitId: searchState?.unitId },
      { onSuccess: (data) => setDataTable(data) },
    );
  }, [searchState, searchMutate, form]);

  const onSubmit = React.useCallback(
    async (formData: ControlSettingsFormValues) => {
      const { selectedPoints } = formData;

      const batchAoVal = "batchAoValue" in formData ? formData.batchAoValue.trim() : "";
      const batchDoVal = "batchDoValue" in formData ? formData.batchDoValue : "";
      const settingVals = "settingValues" in formData ? formData.settingValues : {};

      const batchData = {
        pointTypeName: appliedSearch.pointTypeName ?? "",
        batchAoValue: batchAoVal,
        batchDoValue: batchDoVal,
        batchUnitName: appliedSearch.unitName ?? "",
      };

      const writePayload = buildExecutionPayload({
        execMode: "write",
        mode: formData.mode,
        checkedRows: selectedPoints,
        settingValues: settingVals,
        batchData,
      });

      await controlExecution(writePayload, {
        onSuccess: (writeResult) => {
          const resultMap = new Map(writeResult.map((r) => [String(r.pointId), r]));

          const updatedRows = dataTable.map((row) => {
            const res = resultMap.get(row.pointId);
            if (!res) return row;
            return {
              ...row,
              result: res.controlResult,
              detail: res.pointDetail,
            };
          });

          setDataTable(updatedRows);

          // ── Tính overall result ──────────────────────────────
          const checkedUpdated = updatedRows.filter((r) =>
            selectedPoints.some((c) => c.pointId === r.pointId),
          );
          const overall = computeOverallResult(checkedUpdated);
          setOverallResult(overall);
        },
        onError: (error) => {
          setOverallResult(undefined);
          handleError(error);
        },
      });
    },
    [appliedSearch, dataTable, controlExecution],
  );

  const handleExecuteControl = React.useCallback(async () => {
    const mode = form.getValues("mode");
    const selectedPoints = form.getValues("selectedPoints");

    if (selectedPoints?.length === 0) {
      notification.error(t("msg.noPointSelected"));
      return;
    }

    if (mode === ControlSettingsModeValue.BATCH) {
      const firstPoint = selectedPoints[0];
      if (!selectedPoints?.every((r) => r.pointTypeName === firstPoint.pointTypeName)) {
        notification.error(t("msg.typeNotConsistent"));
        return;
      }
    }

    form.handleSubmit(onSubmit)();
  }, [t, form, onSubmit]);

  React.useEffect(() => {
    if (!hasManuallySearched.current && searchState.unitName) {
      setAppliedSearch((prev) => ({ ...prev, unitName: searchState.unitName }));
      hasManuallySearched.current = true;
    }
  }, [searchState]);

  const value = React.useMemo<ControlSettingsContextValue>(
    () => ({
      mode,
      handleModeChange,
      appliedSearch,
      searchState,
      isSearching,
      handleSearchStateChange,
      handleSearch,
      dataTable,
      clearFieldError,
      isExecuting,
      overallResult,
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
      dataTable,
      clearFieldError,
      isExecuting,
      overallResult,
      handleExecuteControl,
    ],
  );

  return (
    <ControlSettingsContext.Provider value={value}>
      <FormProvider {...form}>
        <form>{children}</form>
      </FormProvider>
    </ControlSettingsContext.Provider>
  );
};

export const useControlSettingsContext = () => {
  const context = React.useContext(ControlSettingsContext);
  if (!context) {
    throw new Error("useControlSettingsContext must be used within ControlSettingsProvider");
  }
  return context;
};
