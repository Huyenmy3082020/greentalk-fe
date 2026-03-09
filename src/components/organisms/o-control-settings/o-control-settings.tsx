import React from "react";

import { OControlSettingsFilter } from "./o-control-settings-filter";
import { OControlSettingsTable } from "./o-control-settings-table";

/**
 * Description: Main container for the Control Settings Screen (制御設定画面).
 * Renders breadcrumb, title, filter section, and table section.
 * @returns {JSX.Element} - The rendered control settings screen.
 */
export const OControlSettings = () => {
  const [group, setGroup] = React.useState("");
  const [pointType, setPointType] = React.useState("");
  const [unit, setUnit] = React.useState("");

  /**
   * Description: Handle search button click.
   * Logs the current filter state for debugging.
   */
  const handleSearch = () => {
    console.warn("===== 検索 =====");
    console.warn("Filters:", { group, pointType, unit });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Section 1: Filter */}
      <OControlSettingsFilter
        group={group}
        pointType={pointType}
        unit={unit}
        onGroupChange={setGroup}
        onPointTypeChange={setPointType}
        onUnitChange={setUnit}
        onSearch={handleSearch}
      />

      {/* Section 2: Table */}
      <OControlSettingsTable data={[]} />
    </div>
  );
};
