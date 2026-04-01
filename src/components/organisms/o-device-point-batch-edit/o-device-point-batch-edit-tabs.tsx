import React from "react";
import { useTranslation } from "react-i18next";

import { useDevicePointBatchEditContext } from "./o-device-point-batch-edit-provider";
import { ODevicePointBatchEditTable } from "./o-device-point-batch-edit-table";

import { ATabs, type ATabItem } from "@/components/atoms/a-tabs";

export const ODevicePointBatchEditTabs = () => {
  const { t } = useTranslation("device-batch");
  const { data, activeTab, setActiveTab } = useDevicePointBatchEditContext();

  const tabs: ATabItem[] = React.useMemo(() => {
    if (!data?.tabs || data.tabs.length === 0) return [];
    return data?.tabs?.map((tab, index) => ({
      value: tab.tabName,
      label: index === 0 ? t("tabs.main") : t("tabs.powerConditioner", { number: index }),
      content: <ODevicePointBatchEditTable points={tab?.points ?? []} />,
    }));
  }, [t, data?.tabs]);

  return (
    <ATabs
      tabs={tabs}
      value={activeTab}
      onChange={setActiveTab}
      className="w-full"
      classNames={{
        wrapper: "w-full overflow-x-auto",
      }}
    />
  );
};
