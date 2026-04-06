import React from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useDevicePointBatchEditContext } from "./o-device-point-batch-edit-provider";
import { ODevicePointBatchEditTable } from "./o-device-point-batch-edit-table";

import type { DevicePointBatchEditFormData } from "./o-device-point-batch-edit.schema";

import { ATabs, type ATabItem } from "@/components/atoms/a-tabs";

export const ODevicePointBatchEditTabs = () => {
  const { t } = useTranslation("device-batch");
  const { data, activeTab, setActiveTab, indexMap, isRefetching } =
    useDevicePointBatchEditContext();
  const { formState } = useFormContext<DevicePointBatchEditFormData>();

  const tabs: ATabItem[] = React.useMemo(() => {
    if (!data?.tabs || data.tabs.length === 0) return [];

    return data?.tabs?.map((tab, index) => {
      const hasError =
        tab.points?.some((point) => {
          const fieldIndex = indexMap[point.deviceDataId];
          return fieldIndex !== undefined && !!formState.errors.points?.[fieldIndex];
        }) ?? false;

      return {
        value: tab.tabName,
        label: index === 0 ? t("tabs.main") : t("tabs.powerConditioner", { number: index }),
        content: (
          <ODevicePointBatchEditTable
            points={tab.points ?? []}
            isLoading={isRefetching || formState.isSubmitting}
          />
        ),
        isError: hasError,
      };
    });
  }, [t, data?.tabs, indexMap, formState, isRefetching]);

  return (
    <ATabs
      tabs={tabs}
      value={activeTab}
      onChange={setActiveTab}
      className="w-full"
      classNames={{
        wrapper: "w-full overflow-x-auto text-end",
      }}
    />
  );
};
