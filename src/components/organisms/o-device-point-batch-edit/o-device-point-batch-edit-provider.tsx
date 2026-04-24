import React, { createContext, useContext, useEffect } from "react";
import { FormProvider, useFieldArray, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";

import {
  createDevicePointBatchEditSchema,
  devicePointBatchEditPatternSchema,
  type DevicePointBatchEditFormData,
  type DevicePointBatchEditPatternFormData,
} from "./o-device-point-batch-edit.schema";

import { useI18nForm } from "@/hooks";
import { getSearchParamValue, ROUTES } from "@/lib/configs";
import { notification } from "@/lib/notification";
import { useDevicePointBatchQuery } from "@/services/hooks";
import {
  DevicePointPattern,
  DevicePointStatus,
  type DevicePointBatchData,
  type DevicePointBatchFormPoint,
  type DevicePointPatternType,
  type DevicePointStatusType,
} from "@/types";

interface DevicePointBatchEditContextValue {
  data: DevicePointBatchData | undefined;
  dataRefetch: () => void;
  deviceId: string;
  isLoading: boolean;
  isRefetching: boolean;
  activeTab?: string;
  setActiveTab: (tab: string) => void;
  indexMap: Record<number, number>;
  applyDevicePattern: (deviceName: string, pattern: DevicePointPatternType) => void;
  deleteConfirm?: boolean;
  setDeleteConfirm: React.Dispatch<React.SetStateAction<boolean>>;
  deleteNavigatingRef: React.RefObject<boolean>;
  formPattern: UseFormReturn<DevicePointBatchEditPatternFormData>;
}

// ─── Context ─────────────────────────────────────────────────────────────────

const DevicePointBatchEditContext = createContext<DevicePointBatchEditContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────

export const ODevicePointBatchEditProvider = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const deviceId = getSearchParamValue(location.search, "did") ?? "";
  const { t } = useTranslation("device-batch");
  const BULK_DEVICE_SOLAR_VIEW = 150100;
  const {
    data,
    isLoading,
    refetch: dataRefetch,
    isRefetching,
  } = useDevicePointBatchQuery(deviceId);
  useEffect(() => {
    if (!deviceId) {
      navigate(ROUTES.DASHBOARD.UTILITY.DEVICE_LIST, { replace: true });
    }
  }, [deviceId, navigate]);

  useEffect(() => {
    if (data) {
      if (data.deviceInfoId !== BULK_DEVICE_SOLAR_VIEW) {
        notification.error(t("bulk_point_registration_not_supported"));
        navigate(ROUTES.DASHBOARD.UTILITY.DEVICE_LIST, { replace: true });
      }
    }
  }, [data, navigate]);

  const [activeTab, setActiveTab] = React.useState<string | undefined>();
  const [deleteConfirm, setDeleteConfirm] = React.useState<boolean>(false);
  const deleteNavigatingRef = React.useRef<boolean>(false);

  // ── Build flat points array from all tabs for form initialization ──────────
  const initialPoints = React.useMemo<DevicePointBatchFormPoint[]>(() => {
    if (!data?.tabs) return [];
    return data.tabs.flatMap((tab) =>
      (tab.points ?? []).map((point) => ({
        // read-only identifiers
        deviceDataId: point.deviceDataId,
        pointId: point.pointId,
        pointType: point.pointType,
        // editable fields
        pointName: point.pointName ?? "",
        pointStatus: String(point.pointStatus ?? DevicePointStatus.NORMAL) as DevicePointStatusType,
        integral: point.integral ?? "",
        fractional: point.fractional ?? "",
        // checkbox state
        makeChecked: false,
        updateChecked: false,
        deleteChecked: false,
      })),
    );
  }, [data]);

  const formPattern = useI18nForm<DevicePointBatchEditPatternFormData>({
    schema: devicePointBatchEditPatternSchema(t),
    values: {
      deviceName: data?.deviceName ?? "",
      pattern: DevicePointPattern.DEVICE_DATA_NAME,
    },
    mode: "onChange",
  });

  const schema = React.useMemo(() => createDevicePointBatchEditSchema(t), [t]);

  const form = useI18nForm<DevicePointBatchEditFormData>({
    schema,
    defaultValues: {
      points: initialPoints,
    },
    mode: "onChange",
  });

  const { fields } = useFieldArray({ control: form.control, name: "points" });

  const indexMap = React.useMemo<Record<number, number>>(
    () =>
      fields.reduce(
        (acc, field, index) => {
          acc[field.deviceDataId] = index;
          return acc;
        },
        {} as Record<number, number>,
      ),
    [fields],
  );

  const applyDevicePattern = React.useCallback(
    (deviceName: string, pattern: DevicePointPatternType) => {
      if (!data?.tabs) return;

      data?.tabs?.forEach((tab) => {
        tab.points?.forEach((point) => {
          const index = indexMap[point.deviceDataId];
          if (index === undefined) return;

          const current = form.getValues(`points.${index}`);
          const isNew = point.pointId === null;
          const isChecked = isNew ? current.makeChecked : current.updateChecked;
          if (!isChecked) return;

          let newName = deviceName;
          if (pattern === DevicePointPattern.DEVICE_DATA_NAME) {
            newName =
              deviceName.length > 0
                ? `${deviceName} ${point.deviceDataName}`
                : point.deviceDataName;
          } else if (pattern === DevicePointPattern.SERIAL_NUMBER) {
            newName =
              deviceName.length > 0
                ? `${deviceName} ${point.deviceDataId}`
                : String(point.deviceDataId);
          }

          form.setValue(`points.${index}.pointName`, newName, { shouldValidate: true });
        });
      });
    },
    [form, data?.tabs, indexMap],
  );

  React.useEffect(() => {
    if (!activeTab && data?.tabs && data.tabs.length !== 0) {
      setActiveTab(data.tabs[0]?.tabName);
    }
  }, [activeTab, data?.tabs]);

  React.useEffect(() => {
    form.reset({ points: initialPoints });
  }, [form, initialPoints]);
  return (
    <DevicePointBatchEditContext.Provider
      value={{
        data,
        dataRefetch,
        deviceId,
        isLoading,
        isRefetching,
        activeTab,
        setActiveTab,
        indexMap,
        applyDevicePattern,
        deleteConfirm,
        setDeleteConfirm,
        deleteNavigatingRef,
        formPattern,
      }}
    >
      <FormProvider {...form}>{children}</FormProvider>
    </DevicePointBatchEditContext.Provider>
  );
};

export const useDevicePointBatchEditContext = (): DevicePointBatchEditContextValue => {
  const ctx = useContext(DevicePointBatchEditContext);
  if (!ctx) {
    throw new Error("useDevicePointBatchEdit must be used within <DevicePointBatchEditProvider>");
  }
  return ctx;
};
