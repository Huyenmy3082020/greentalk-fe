import { OSurveillanceTermRegisteredTable } from "./o-surveillance-term-registered-table";
import { OSurveillanceTermSettingsBasic } from "./o-surveillance-term-settings-basic";
import { OSurveillanceTermSettingsPeriod } from "./o-surveillance-term-settings-period";

export const OSurveillanceTermSettings = () => {
  return (
    <div className="grid grid-cols-2 2xl:grid-cols-1 gap-4">
      <OSurveillanceTermSettingsBasic />
      <OSurveillanceTermSettingsPeriod />
      <div className="max-2xl:col-span-2">
        <OSurveillanceTermRegisteredTable />
      </div>
    </div>
  );
};
