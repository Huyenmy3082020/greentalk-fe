"use client";

import React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { AInput } from "@/components/atoms/a-input";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ATabs } from "@/components/atoms/a-tabs";
import { ScrollArea } from "@/components/ui/scroll-area";

// Custom styles for green theme
const greenTabsStyle = `
  [data-slot="a-tabs"] [data-state="active"] {
    color: #178D23 !important;
    border-bottom-color: #178D23 !important;
  }
  [data-slot="a-tabs"] [data-state="active"] svg {
    color: #178D23 !important;
  }
`;

export const OAccountSettingsForm = () => {
  const { t } = useTranslation("account");
  const [activeTab, setActiveTab] = React.useState("basicInfo");
  const [formData, setFormData] = React.useState({
    userId: "Administrator",
    userNameDisplay: "管理者",
    userNameEditable: "システム管理者",
    password: "••••••••••••",
    initialScreen: "simpleGraph",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    console.log("Form submitted:", formData);
  };

  const initialScreenItems = [
    {
      id: "accountSettings",
      value: "accountSettings",
      label: t("initialScreenOptions.accountSettings"),
    },
    {
      id: "trendGraph1",
      value: "trendGraph1",
      label: t("initialScreenOptions.trendGraph"),
    },
    {
      id: "simpleGraph",
      value: "simpleGraph",
      label: t("initialScreenOptions.simpleGraph"),
    },
    {
      id: "demandGraph",
      value: "demandGraph",
      label: t("initialScreenOptions.demandGraph"),
    },
    {
      id: "trendGraph2",
      value: "trendGraph2",
      label: t("initialScreenOptions.trendGraph"),
    },
    {
      id: "trendGraph3",
      value: "trendGraph3",
      label: t("initialScreenOptions.trendGraph"),
    },
    {
      id: "managementGraph",
      value: "managementGraph",
      label: t("initialScreenOptions.managementGraph"),
    },
    {
      id: "trendGraph4",
      value: "trendGraph4",
      label: t("initialScreenOptions.trendGraph"),
    },
    {
      id: "trendGraph5",
      value: "trendGraph5",
      label: t("initialScreenOptions.trendGraph"),
    },
    {
      id: "list",
      value: "list",
      label: t("initialScreenOptions.list"),
    },
  ];

  const tabs = [
    {
      value: "basicInfo",
      label: t("tabs.basicInfo"),
      content: (
        <div className="py-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* User ID - Read Only */}
            <div className="flex items-center gap-4">
              <label className="min-w-[140px] text-sm font-medium text-foreground">
                {t("fields.userId")}
              </label>
              <div className="flex-1 max-w-[600px]">
                <AInput
                  value={formData.userId}
                  disabled
                  className="bg-muted text-muted-foreground"
                  variant="xl"
                />
              </div>
            </div>

            {/* User Name Display - Read Only */}
            <div className="flex items-center gap-4">
              <label className="min-w-[140px] text-sm font-medium text-foreground">
                {t("fields.userName")}
              </label>
              <div className="flex-1 max-w-[600px]">
                <AInput
                  value={formData.userNameDisplay}
                  disabled
                  className="bg-muted text-muted-foreground"
                  variant="xl"
                />
              </div>
            </div>

            {/* User Name Editable */}
            <div className="flex items-center gap-4">
              <label className="min-w-[140px] text-sm font-medium text-foreground">
                {t("fields.userName")}
              </label>
              <div className="flex-1 max-w-[600px]">
                <AInput
                  value={formData.userNameEditable}
                  onChange={(e) => setFormData({ ...formData, userNameEditable: e.target.value })}
                  variant="xl"
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex items-center gap-4">
              <label className="min-w-[140px] text-sm font-medium text-foreground">
                {t("fields.password")}
              </label>
              <div className="flex flex-1 max-w-[600px] gap-3">
                <AInput
                  type="password"
                  value={formData.password}
                  disabled
                  className="flex-1 bg-muted text-muted-foreground"
                  variant="xl"
                />
                <AButton
                  type="button"
                  className="bg-[#178D23] hover:bg-[#15791f] text-white px-8 h-11"
                  onClick={() => console.log("Change password")}
                >
                  {t("buttons.change")}
                </AButton>
              </div>
            </div>

            {/* Initial Screen Selection */}
            <div className="flex flex-col gap-4">
              <label className="min-w-[140px] text-sm font-medium text-foreground pt-1">
                {t("fields.initialScreen")}
              </label>
              <div className="flex-1 max-w-full">
                <ScrollArea className="h-[280px] border rounded-md p-4">
                  <ARadioGroup
                    value={formData.initialScreen}
                    onValueChange={(value) => setFormData({ ...formData, initialScreen: value })}
                    items={initialScreenItems}
                    variant="default"
                  />
                </ScrollArea>
              </div>
            </div>
          </form>
        </div>
      ),
    },
    {
      value: "managementSettings",
      label: t("tabs.managementSettings"),
      content: (
        <div className="py-8">
          <p className="text-muted-foreground">{t("tabs.managementSettings")} content</p>
        </div>
      ),
    },
    {
      value: "functionSettings",
      label: t("tabs.functionSettings"),
      content: (
        <div className="py-8">
          <p className="text-muted-foreground">{t("tabs.functionSettings")} content</p>
        </div>
      ),
    },
  ];

  return (
    <>
      <style>{greenTabsStyle}</style>
      <div className="bg-card rounded-lg shadow-sm p-6">
        {/* Header with Tabs and Register Button */}
        <div className="flex justify-between items-start gap-6 mb-6">
          <div className="flex-1">
            <ATabs tabs={tabs} value={activeTab} onChange={setActiveTab} className="w-full" />
          </div>
          <AButton
            type="submit"
            className="bg-[#178D23] hover:bg-[#15791f] text-white px-12 h-10 shrink-0"
            onClick={handleSubmit}
          >
            {t("buttons.register")}
          </AButton>
        </div>
      </div>
    </>
  );
};
