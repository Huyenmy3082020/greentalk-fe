import { useMemo, useState } from "react";

import { AlertBanner } from "./o-pcs-alert-banner";
import { OPcsDeviceSelector } from "./o-pcs-device-selector";
import { OPcsPointPanel } from "./o-pcs-point-panel";
import { normalizePcsData } from "./o-pcs-status-helper";
import { OPcsTabBar } from "./o-pcs-tab-bar";

import type { HoveredBit, PcsNormalizedData, PcsStatusMap } from "@/types";

import {
  usePcsStatusDeviceQuery,
  usePcsStatusQuery,
  usePcsStatusSearchQuery,
} from "@/services/hooks/use-pcs-status";

export function OPcsStatus() {
  const [selectedGroup, setSelectedGroup] = useState("");
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [hoveredBit, setHoveredBit] = useState<HoveredBit | null>(null);

  const { data: deviceList = [] } = usePcsStatusDeviceQuery(true);

  const effectiveSelectedGroup = useMemo(() => {
    if (selectedGroup) return selectedGroup;
    if (deviceList.length === 0) return "";
    const selected = deviceList.find((item) => item.selected === true || item.selected === "1");
    return selected?.selectValue ?? deviceList[0].selectValue;
  }, [deviceList, selectedGroup]);

  const searchParams = useMemo(
    () => ({ deviceId: effectiveSelectedGroup }),
    [effectiveSelectedGroup],
  );
  const { data: pcsSearchData } = usePcsStatusSearchQuery(
    searchParams,
    Boolean(effectiveSelectedGroup),
  );

  const pcsData = useMemo<PcsNormalizedData>(
    () => normalizePcsData(pcsSearchData?.pcsData ?? {}),
    [pcsSearchData],
  );

  const pointIds = useMemo(
    () =>
      Object.values(pcsData)
        .flat()
        .map((point) => Number(point.pointId))
        .filter((pointId) => Number.isFinite(pointId) && pointId > 0),
    [pcsData],
  );

  const statusParams = useMemo(() => ({ pointIds }), [pointIds]);
  const { data: pcsStatusData } = usePcsStatusQuery(statusParams, pointIds.length > 0);

  const statusMap = useMemo<PcsStatusMap>(() => pcsStatusData?.pcsStatus ?? {}, [pcsStatusData]);
  const tabNames = useMemo(() => Object.keys(pcsData), [pcsData]);

  const effectiveActiveTab = useMemo(() => {
    if (activeTab && tabNames.includes(activeTab)) return activeTab;
    return tabNames[0] ?? null;
  }, [activeTab, tabNames]);

  const activePoints = useMemo(
    () => (effectiveActiveTab ? (pcsData[effectiveActiveTab] ?? []) : []),
    [effectiveActiveTab, pcsData],
  );

  return (
    <div>
      <OPcsDeviceSelector
        deviceList={deviceList}
        selectedGroup={effectiveSelectedGroup}
        onChange={(value) => {
          setSelectedGroup(value);
          setActiveTab(null);
        }}
      />

      {tabNames.length > 0 && (
        <OPcsTabBar
          tabNames={tabNames}
          activeTab={effectiveActiveTab}
          pcsData={pcsData}
          statusMap={statusMap}
          onTabChange={setActiveTab}
        />
      )}
      <div className="p-4 bg-white rounded-2xl">
        <AlertBanner hoveredBit={hoveredBit} />
        <OPcsPointPanel
          points={activePoints}
          statusMap={statusMap}
          onBitHover={setHoveredBit}
          onBitLeave={() => setHoveredBit(null)}
        />
      </div>
    </div>
  );
}
