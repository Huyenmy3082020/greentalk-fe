import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  useQueryStates,
  type UseQueryStatesKeysMap,
} from "nuqs";

import type { DeviceFilterQuery } from "@/types";

import { ODeviceTable } from "@/components/organisms/o-device";
import { useDeviceListQuery } from "@/services/hooks";

export default function DeviceSettingsPage() {
  const [filter, setFilter] = useQueryStates<UseQueryStatesKeysMap<DeviceFilterQuery>>({
    deviceName: parseAsString.withDefault(""),
    deviceMakerId: parseAsArrayOf(parseAsInteger, ";").withDefault([]),
  });

  const { data, isLoading } = useDeviceListQuery(filter as DeviceFilterQuery);

  return (
    <ODeviceTable
      filter={filter as DeviceFilterQuery}
      setFilter={setFilter}
      data={data}
      isLoading={isLoading}
    />
  );
}
