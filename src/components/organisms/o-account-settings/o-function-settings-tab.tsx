"use client";

import { SquarePen } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { OPointSelectionDialog } from "./o-point-selection-dialog";
import { OSimpleGraphEditDialog } from "./o-simple-graph-edit-dialog";

import { ABadge } from "@/components/atoms/a-badge";
import { AButton } from "@/components/atoms/a-button";
import { APageLoading } from "@/components/atoms/a-loading";
import { Subtitle1 } from "@/components/atoms/a-typography";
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
  usePostFavoritePointConfig,
  usePostSimpleGraphPointConfig,
} from "@/services/hooks/use-config-account";
import { useAuthStore } from "@/stores";
import {
  type FavoritePointConfig,
  type FavoritePointConfigRequest,
  MenuId,
  SECTION_TO_MENU_ID,
  type SimpleGraphPointConfigRequest,
} from "@/types";

interface SectionData {
  id: string;
  points: FavoritePointConfig[];
}

export const OFunctionSettingsTab = () => {
  const { t } = useTranslation("account");
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isSimpleGraphDialogOpen, setIsSimpleGraphDialogOpen] = React.useState(false);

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

  // Mutations
  const postFavoritePointConfig = usePostFavoritePointConfig();
  const postSimpleGraphPointConfig = usePostSimpleGraphPointConfig();

  // Build sections data from queries
  const sections: SectionData[] = [
    {
      id: "demandGraph30min",
      points: demandGraph30minQuery.data?.filter((p) => p.isFavorite) || [],
    },
    {
      id: "demandGraph60min",
      points: demandGraph60minQuery.data?.filter((p) => p.isFavorite) || [],
    },
    {
      id: "managementGraph",
      points: managementGraphQuery.data?.filter((p) => p.isFavorite) || [],
    },
    {
      id: "simpleGraph",
      points: officialDemandQuery.data?.filter((p) => p.isFavorite) || [],
    },
    {
      id: "trendGraph",
      points: trendGraphQuery.data?.filter((p) => p.isFavorite) || [],
    },
  ];

  const simpleGraphPoints = simpleGraphQuery.data?.filter((p) => p.isFavorite) || [];

  const isLoading =
    demandGraph30minQuery.isLoading ||
    demandGraph60minQuery.isLoading ||
    managementGraphQuery.isLoading ||
    trendGraphQuery.isLoading ||
    officialDemandQuery.isLoading ||
    simpleGraphQuery.isLoading;

  const handleConfirmSelection = async (selectedPoints: Record<string, string[]>) => {
    // Collect all points from all sections into a single batch request
    const allRequests = Object.entries(selectedPoints).flatMap(([sectionId, pointIds]) => {
      const menuId = SECTION_TO_MENU_ID[sectionId];
      if (!menuId) return [];

      return pointIds
        .map((pointIdStr) => {
          const pointId = parseInt(pointIdStr, 10);
          if (isNaN(pointId)) return null;
          return { pointId, menuItemId: menuId as string };
        })
        .filter((req): req is FavoritePointConfigRequest => req !== null);
    });

    if (allRequests.length > 0) {
      postFavoritePointConfig.mutate(allRequests);
    }
  };

  const handleSimpleGraphConfirm = (selectedPoints: string[]) => {
    // Batch all selected points for simple graph into one request
    const requests = selectedPoints
      .map((pointIdStr) => {
        const pointId = parseInt(pointIdStr, 10);
        if (isNaN(pointId)) return null;
        return { pointId, menuItemId: MenuId.TREND as string };
      })
      .filter((req): req is SimpleGraphPointConfigRequest => req !== null);

    if (requests.length > 0) {
      postSimpleGraphPointConfig.mutate(requests);
    }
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
              <Subtitle1 className="text-foreground">
                {t(`functionSettings.${section.id}`)}
              </Subtitle1>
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
                <Subtitle1 className="text-foreground">
                  {t("functionSettings.simpleGraph")}
                </Subtitle1>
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
      />

      {/* Simple Graph Edit Dialog */}
      <OSimpleGraphEditDialog
        open={isSimpleGraphDialogOpen}
        onOpenChange={setIsSimpleGraphDialogOpen}
        onConfirm={handleSimpleGraphConfirm}
      />
    </div>
  );
};
