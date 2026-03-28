import React from "react";
import { useTranslation } from "react-i18next";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { DeviceFilterQuery } from "@/types";

import { ASelect } from "@/components/atoms/a-select";
import { MCardFilter } from "@/components/molecules/m-card-filter";
import { useDeviceMakerListQuery } from "@/services/hooks/use-device";

interface DeviceFilterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRest: () => void;
  filter: DeviceFilterQuery;
  onFilter: (filter: DeviceFilterQuery) => void;
}
export const DeviceFilter: React.FC<DeviceFilterProps> = ({
  open,
  onOpenChange,
  filter,
  onFilter,
  onRest,
}) => {
  const { t } = useTranslation("device");
  const { data: makers } = useDeviceMakerListQuery();

  const makerOptions: ASelectOption[] = React.useMemo(
    () =>
      makers?.map((item) => ({
        value: String(item.deviceMakerId),
        label: item.companyName,
      })) ?? [],
    [makers],
  );
  /**
   * Reset filter selections (UI + URL state).
   * @param _unused - No params.
   */
  const handleReset = () => {
    onRest();
  };

  return (
    <MCardFilter
      open={open}
      onOpenChange={onOpenChange}
      onReset={handleReset}
      classNames={{ content: "grid-cols-1" }}
    >
      <ASelect
        id="deviceMakerName"
        label={t("makerName")}
        placeholder={t("makerName")}
        value={filter.deviceMakerId?.length ? String(filter.deviceMakerId[0]) : undefined}
        onChange={(value) => {
          const deviceMakerId = value ? [Number(value)] : [];

          onFilter({
            ...filter,
            deviceMakerId,
          });
        }}
        options={makerOptions}
        clearable
        className="col-span-2 w-full"
      />
    </MCardFilter>
  );
};
