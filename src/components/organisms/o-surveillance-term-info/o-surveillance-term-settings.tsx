import { OSurveillanceTermBasicSettings } from "./o-surveillance-term-basic-settings";
import { OSurveillanceTermMonitoringTable } from "./o-surveillance-term-monitoring-table";
import { OSurveillanceTermPeriodSettings } from "./o-surveillance-term-period-settings";

export const OSurveillanceTermSettings = () => {
  return (
    <div className="grid grid-cols-1 gap-4">
      <OSurveillanceTermBasicSettings />
      <OSurveillanceTermPeriodSettings />
      <div>
        <OSurveillanceTermMonitoringTable />
      </div>
    </div>
  );
};
