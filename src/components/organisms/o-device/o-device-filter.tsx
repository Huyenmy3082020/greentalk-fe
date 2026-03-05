import React from "react";
import { useTranslation } from "react-i18next";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { DeviceFilterQuery } from "@/types";

import { AMultiSelect } from "@/components/atoms/a-multi-select";
import { MCardFilter } from "@/components/molecules/m-card-filter";
import { useDeviceMakerListQuery } from "@/services/hooks/use-device";

interface DeviceFilterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  filter: DeviceFilterQuery;
  onFilter: (filter: DeviceFilterQuery) => void;
}
export const DeviceFilter: React.FC<DeviceFilterProps> = ({
  open,
  onOpenChange,
  filter,
  onFilter,
}) => {
  const { t } = useTranslation("device");
  const { data: makers } = useDeviceMakerListQuery();

  const [draftFilter, setDraftFilter] = React.useState<DeviceFilterQuery>(filter);

  React.useEffect(() => {
    if (open) {
      setDraftFilter(filter);
    }
  }, [open, filter]);

  const makerOptions: ASelectOption[] = React.useMemo(
    () =>
      makers?.map((item) => ({
        value: String(item.deviceMakerId),
        label: item.companyName,
      })) ?? [],
    [makers],
  );

  const handleApply = () => {
    onFilter(draftFilter);
  };

  const handleReset = () => {
    setDraftFilter({
      ...draftFilter,
      deviceMakerId: [],
    });
  };

  return (
    <MCardFilter
      open={open}
      onOpenChange={onOpenChange}
      onReset={handleReset}
      onApply={handleApply}
      classNames={{ content: "grid-cols-1" }}
    >
      <AMultiSelect
        id="deviceMakerName"
        label={t("makerName")}
        options={makerOptions}
        selected={(draftFilter.deviceMakerId ?? []).map(String)}
        onChange={(selected: string[]) =>
          setDraftFilter({
            ...draftFilter,
            deviceMakerId: selected.map((id) => Number(id)),
          })
        }
        className="col-span-2 w-full"
      />
    </MCardFilter>
  );
};
