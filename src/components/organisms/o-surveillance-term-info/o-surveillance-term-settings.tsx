import { OSurveillanceTermMonitoringTable } from "./o-surveillance-term-monitoring-table";
import { OSurveillanceTermPeriodSettings } from "./o-surveillance-term-period-settings";
import { OSurveillanceTermSettingsBasic } from "./o-surveillance-term-settings-basic";

export const OSurveillanceTermSettings = () => {
  return (
    <div className="grid grid-cols-2 2xl:grid-cols-1 gap-4">
      <OSurveillanceTermSettingsBasic />
      <OSurveillanceTermPeriodSettings />
      <div className="max-2xl:col-span-2">
        <OSurveillanceTermMonitoringTable />
      </div>
    </div>
  );
};
