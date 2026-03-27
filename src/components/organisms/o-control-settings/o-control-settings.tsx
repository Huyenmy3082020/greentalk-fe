import { OControlSettingsFilter } from "./o-control-settings-filter";
import { OControlSettingsTable } from "./o-control-settings-table";
export const OControlSettings = () => {
  return (
    <div className="flex flex-col gap-6 min-h-0 flex-1">
      <OControlSettingsFilter />
      <OControlSettingsTable />
    </div>
  );
};
