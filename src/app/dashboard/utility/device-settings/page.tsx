import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  useQueryStates,
  type UseQueryStatesKeysMap,
} from "nuqs";
import { useTranslation } from "react-i18next";

import type { DeviceFilterQuery } from "@/types";

import { ABadge } from "@/components/atoms/a-badge";
import { Body1 } from "@/components/atoms/a-typography";
import { ODeviceTable } from "@/components/organisms/o-device";
import { useDeviceListQuery } from "@/services/hooks";

export default function DeviceSettingsPage() {
  const { t } = useTranslation("device");
  const [filter, setFilter] = useQueryStates<UseQueryStatesKeysMap<DeviceFilterQuery>>({
    deviceName: parseAsString.withDefault(""),
    deviceMakerId: parseAsArrayOf(parseAsInteger, ";").withDefault([]),
  });

  const { data, isLoading, total } = useDeviceListQuery(filter as DeviceFilterQuery);

  return (
    <div className="flex flex-col gap-6 min-h-0">
      <div className="flex justify-end">
        <ABadge
          variant="outline"
          className="px-2 py-1 border-primary text-primary bg-transparent rounded-[4px]"
        >
          <Body1>{t("deviceRegistrationCount") + ": " + `${total}/20`}</Body1>
        </ABadge>
      </div>
      <ODeviceTable
        filter={filter as DeviceFilterQuery}
        setFilter={setFilter}
        data={data}
        isLoading={isLoading}
      />
    </div>
  );
}
