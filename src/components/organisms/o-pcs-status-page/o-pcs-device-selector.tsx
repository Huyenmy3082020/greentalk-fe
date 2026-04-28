import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import type { PcsDeviceItem } from "@/types";

import { ASelect } from "@/components/atoms/a-select";

interface OPcsDeviceSelectorProps {
  deviceList: PcsDeviceItem[];
  selectedGroup: string;
  onChange: (value: string) => void;
}

export function OPcsDeviceSelector({
  deviceList,
  selectedGroup,
  onChange,
}: OPcsDeviceSelectorProps) {
  const { t } = useTranslation("pcs-status");
  const options = useMemo(
    () =>
      deviceList.map((d) => ({
        value: d.selectValue,
        label: d.selectName,
      })),
    [deviceList],
  );

  return (
    <div className="p-4 bg-white rounded-2xl">
      <ASelect
        label={t("filter.device")}
        options={options}
        value={selectedGroup}
        emptyText={t("empty.select")}
        onChange={onChange}
        className="w-[320px] "
        classNames={{
          label: "bg-white",
        }}
      />
    </div>
  );
}
