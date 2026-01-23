"use client";

import { SquarePen } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { OPointSelectionDialog } from "./o-point-selection-dialog";
import { OSimpleGraphEditDialog } from "./o-simple-graph-edit-dialog";

import { ABadge } from "@/components/atoms/a-badge";
import { AButton } from "@/components/atoms/a-button";
import { APageLoading } from "@/components/atoms/a-loading";
import { Content1, Subtitle1 } from "@/components/atoms/a-typography";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { UserRole } from "@/lib/constants/role";
import {
  useGetFavoritePointConfig,
  useGetSimpleGraphPointConfig,
} from "@/services/hooks/use-config-account";
import { useAuthStore } from "@/stores";
import { type FavoritePointConfig, MenuId } from "@/types";

interface SectionData {
  id: string;
  points: FavoritePointConfig[];
}

// Local state type for pending selections
export interface FunctionSettingsState {
  favoritePoints: Record<string, string[]>;
  simpleGraphPoints: string[];
  // Dirty flags to track which dialog was modified
  isFavoritePointsDirty: boolean;
  isSimpleGraphPointsDirty: boolean;
}

interface OFunctionSettingsTabProps {
  onStateChange?: (state: FunctionSettingsState) => void;
  initialState?: FunctionSettingsState;
}

export const OFunctionSettingsTab = ({
  onStateChange,
  initialState,
}: OFunctionSettingsTabProps) => {
  const { t } = useTranslation("account");
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isSimpleGraphDialogOpen, setIsSimpleGraphDialogOpen] = React.useState(false);

  // Local state for pending selections (will be synced from API initially)
  const [localFavoritePoints, setLocalFavoritePoints] = React.useState<Record<string, string[]>>(
    {},
  );
  const [localSimpleGraphPoints, setLocalSimpleGraphPoints] = React.useState<string[]>([]);
  // Dirty flags to track which dialog was modified
  const [isFavoritePointsDirty, setIsFavoritePointsDirty] = React.useState(false);
  const [isSimpleGraphPointsDirty, setIsSimpleGraphPointsDirty] = React.useState(false);

  // Get current user for role-based access control
  const user = useAuthStore((s) => s.user);
  const isAdministrator = user?.userType === UserRole.ADMINISTRATOR;

  // Fetch data using React Query hooks
  const demandGraph30minQuery = useGetFavoritePointConfig(MenuId.DEMAND_30);
  const demandGraph60minQuery = useGetFavoritePointConfig(MenuId.DEMAND_60);
  const managementGraphQuery = useGetFavoritePointConfig(MenuId.PERFORMANCE);
  const trendGraphQuery = useGetFavoritePointConfig(MenuId.TREND);
  const officialDemandQuery = useGetFavoritePointConfig(MenuId.OFFICIAL_DEMAND);
  const simpleGraphQuery = useGetSimpleGraphPointConfig();

  const isLoading =
    demandGraph30minQuery.isLoading ||
    demandGraph60minQuery.isLoading ||
    managementGraphQuery.isLoading ||
    trendGraphQuery.isLoading ||
    officialDemandQuery.isLoading ||
    simpleGraphQuery.isLoading;

  // Query data maps for looking up point names
  const queryDataMap: Record<string, FavoritePointConfig[]> = {
    demandGraph30min: demandGraph30minQuery.data || [],
    demandGraph60min: demandGraph60minQuery.data || [],
    managementGraph: managementGraphQuery.data || [],
    officialDemand: officialDemandQuery.data || [],
    trendGraph: trendGraphQuery.data || [],
  };

  // Initialize local state from parent's initialState or API data when loaded
  React.useEffect(() => {
    if (!isLoading) {
      // If parent has state with data, use it (preserves edits when switching tabs)
      const hasParentFavoriteState =
        initialState?.favoritePoints && Object.keys(initialState.favoritePoints).length > 0;
      const hasParentSimpleGraphState =
        initialState?.simpleGraphPoints && initialState.simpleGraphPoints.length > 0;

      if (hasParentFavoriteState) {
        setLocalFavoritePoints(initialState.favoritePoints);
        setIsFavoritePointsDirty(initialState.isFavoritePointsDirty);
      } else {
        // Initialize from API data (first load)
        const initialFavorites: Record<string, string[]> = {};
        Object.entries(queryDataMap).forEach(([sectionId, points]) => {
          initialFavorites[sectionId] = points
            .filter((p) => p.isFavorite)
            .map((p) => String(p.pointId));
        });
        setLocalFavoritePoints(initialFavorites);
      }

      if (hasParentSimpleGraphState) {
        setLocalSimpleGraphPoints(initialState.simpleGraphPoints);
        setIsSimpleGraphPointsDirty(initialState.isSimpleGraphPointsDirty);
      } else {
        // Initialize from API data (first load)
        const initialSimpleGraph = (simpleGraphQuery.data || [])
          .filter((p) => p.isFavorite)
          .map((p) => String(p.pointId));
        setLocalSimpleGraphPoints(initialSimpleGraph);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading]);

  // Notify parent component when local state changes
  React.useEffect(() => {
    onStateChange?.({
      favoritePoints: localFavoritePoints,
      simpleGraphPoints: localSimpleGraphPoints,
      isFavoritePointsDirty,
      isSimpleGraphPointsDirty,
    });
  }, [
    localFavoritePoints,
    localSimpleGraphPoints,
    isFavoritePointsDirty,
    isSimpleGraphPointsDirty,
    onStateChange,
  ]);

  // Build sections data from local state (display points by looking up from API data)
  const sections: SectionData[] = [
    {
      id: "demandGraph30min",
      points: (demandGraph30minQuery.data || []).filter((p) =>
        localFavoritePoints.demandGraph30min?.includes(String(p.pointId)),
      ),
    },
    {
      id: "demandGraph60min",
      points: (demandGraph60minQuery.data || []).filter((p) =>
        localFavoritePoints.demandGraph60min?.includes(String(p.pointId)),
      ),
    },
    {
      id: "managementGraph",
      points: (managementGraphQuery.data || []).filter((p) =>
        localFavoritePoints.managementGraph?.includes(String(p.pointId)),
      ),
    },
    {
      id: "officialDemand",
      points: (officialDemandQuery.data || []).filter((p) =>
        localFavoritePoints.officialDemand?.includes(String(p.pointId)),
      ),
    },
    {
      id: "trendGraph",
      points: (trendGraphQuery.data || []).filter((p) =>
        localFavoritePoints.trendGraph?.includes(String(p.pointId)),
      ),
    },
  ];

  // Simple graph points from local state
  const simpleGraphPoints = (simpleGraphQuery.data || []).filter((p) =>
    localSimpleGraphPoints.includes(String(p.pointId)),
  );

  // Handler for favorite point selection dialog - updates local state only
  const handleConfirmSelection = (selectedPoints: Record<string, string[]>) => {
    setLocalFavoritePoints(selectedPoints);
    setIsFavoritePointsDirty(true);
  };

  // Handler for simple graph selection dialog - updates local state only
  const handleSimpleGraphConfirm = (selectedPoints: string[]) => {
    setLocalSimpleGraphPoints(selectedPoints);
    setIsSimpleGraphPointsDirty(true);
  };

  if (isLoading) {
    return <APageLoading />;
  }

  return (
    <div className="py-8 flex flex-col gap-3 text-primary">
      {/* Favorite Point Selection */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="size-2 rounded-full border border-primary bg-primary"
            aria-hidden="true"
          />
          <Subtitle1 className="text-foreground">
            {t("functionSettings.favoritePointSelection")}
          </Subtitle1>
        </div>
        <AButton
          variant="outline"
          size="sm"
          className="w-[90px] gap-1 border-primary hover:bg-green-700 hover:text-white hover:border-green-700"
          onClick={() => setIsDialogOpen(true)}
        >
          <SquarePen className="size-4" />
          {t("functionSettings.select")}
        </AButton>
      </div>

      {/* Graph Accordions */}
      <Accordion type="multiple" className="w-full">
        {sections.map((section) => (
          <AccordionItem key={section.id} value={section.id} className="border-b border-gray-200">
            <AccordionTrigger className="py-3 hover:no-underline">
              <Content1 className="text-foreground font-normal">
                {t(`functionSettings.${section.id}`)}
              </Content1>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              {section.points.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {section.points.map((point) => (
                    <ABadge
                      key={point.pointId}
                      variant="outline"
                      size="lg"
                      className="border-primary text-primary rounded-[4px] px-2"
                    >
                      {point.pointName}
                    </ABadge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">
                  {t("functionSettings.noPointsSelected", "No points selected")}
                </p>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {/* Simple Graph Point Selection - Only for Administrators */}
      {isAdministrator && (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
              <Subtitle1 className="text-foreground">
                {t("functionSettings.simpleGraphPointSelection")}
              </Subtitle1>
            </div>
            <AButton
              variant="outline"
              size="sm"
              className="w-[90px] gap-1 border-primary hover:bg-green-700 hover:text-white hover:border-green-700"
              onClick={() => setIsSimpleGraphDialogOpen(true)}
            >
              <SquarePen className="size-4" />
              {t("functionSettings.select")}
            </AButton>
          </div>

          {/* Simple Graph Section */}
          <Accordion type="multiple" className="w-full">
            <AccordionItem value="simpleGraphSelection" className="border-b border-gray-200">
              <AccordionTrigger className="py-3 hover:no-underline">
                <Content1 className="text-foreground font-normal">
                  {t("functionSettings.simpleGraph")}
                </Content1>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                {simpleGraphPoints.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {simpleGraphPoints.map((point) => (
                      <ABadge
                        key={point.pointId}
                        variant="outline"
                        size="lg"
                        className="border-primary text-primary rounded-[4px] px-3"
                      >
                        {point.pointName}
                      </ABadge>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    {t("functionSettings.noPointsSelected", "No points selected")}
                  </p>
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </>
      )}

      {/* Point Selection Dialog */}
      <OPointSelectionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onConfirm={handleConfirmSelection}
        initialSelectedPoints={localFavoritePoints}
        sectionsData={queryDataMap}
        isLoading={isLoading}
      />

      {/* Simple Graph Edit Dialog */}
      <OSimpleGraphEditDialog
        open={isSimpleGraphDialogOpen}
        onOpenChange={setIsSimpleGraphDialogOpen}
        onConfirm={handleSimpleGraphConfirm}
        initialSelectedPoints={localSimpleGraphPoints}
        points={simpleGraphQuery.data || []}
        isLoading={simpleGraphQuery.isLoading}
      />
    </div>
  );
};
