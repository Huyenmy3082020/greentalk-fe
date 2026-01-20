"use client";

import { SquarePen } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { OPointSelectionDialog } from "./o-point-selection-dialog";
import { OSimpleGraphEditDialog } from "./o-simple-graph-edit-dialog";

import { ABadge } from "@/components/atoms/a-badge";
import { AButton } from "@/components/atoms/a-button";
import { Subtitle1 } from "@/components/atoms/a-typography";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Mock data - will be replaced with actual API data
const MOCK_SECTIONS = [
  {
    id: "demandGraph30min",
    points: ["積算電力量", "空調電力", "照明電力", "電流", "P2-P3間圧", "P1-P2間間圧"],
  },
  {
    id: "demandGraph60min",
    points: [],
  },
  {
    id: "managementGraph",
    points: [],
  },
  {
    id: "simpleGraph",
    points: ["積算電力量", "P1-有効電力", "P1-ステータス"],
  },
  {
    id: "trendGraph",
    points: [],
  },
];

export const OFunctionSettingsTab = () => {
  const { t } = useTranslation("account");
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isSimpleGraphDialogOpen, setIsSimpleGraphDialogOpen] = React.useState(false);

  const handleConfirmSelection = (selectedPoints: Record<string, string[]>) => {
    console.log("Selected points:", selectedPoints);
    // TODO: Handle selected points - save to form state or API
  };

  const handleSimpleGraphConfirm = (selectedPoints: string[]) => {
    console.log("Simple graph selected points:", selectedPoints);
    // TODO: Handle selected points - save to form state or API
  };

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
          className="w-[90px] gap-1 border-primary"
          onClick={() => setIsDialogOpen(true)}
        >
          <SquarePen className="size-4" />
          {t("functionSettings.select")}
        </AButton>
      </div>

      {/* Graph Accordions */}
      <Accordion type="multiple" className="w-full">
        {MOCK_SECTIONS.map((section) => (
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
                      key={point}
                      variant="outline"
                      size="lg"
                      className="border-primary text-primary rounded-[4px] px-2"
                    >
                      {point}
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

      {/* Simple Graph Point Selection */}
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
          className="w-[90px] gap-1 border-primary"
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
            <Subtitle1 className="text-foreground">{t("functionSettings.simpleGraph")}</Subtitle1>
          </AccordionTrigger>
          <AccordionContent className="pb-4">
            <div className="flex flex-wrap gap-2">
              {["積算電力量", "P1-有効電力", "P1-ステータス"].map((point) => (
                <ABadge
                  key={point}
                  variant="outline"
                  size="lg"
                  className="border-primary text-primary rounded-[4px] px-3"
                >
                  {point}
                </ABadge>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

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
