"use client";

import React from "react";
import { useTranslation } from "react-i18next";

import { OAlarmSettingsTab } from "./o-alarm-settings-tab";
import { OChangePasswordDialog } from "./o-change-password-dialog";
import OInformationSettingsTab from "./o-information-settings-tab";

import { AButton } from "@/components/atoms/a-button";
import { APageLoading } from "@/components/atoms/a-loading";
import { ATabs } from "@/components/atoms/a-tabs";
import { useChangeInformation } from "@/services/hooks/use-change-information";
import { useGetProfile } from "@/services/hooks/use-get-profile";

export const OAccountSettingsForm = () => {
  const { t } = useTranslation("account");
  const [activeTab, setActiveTab] = React.useState("basicInfo");
  const [isChangePasswordOpen, setIsChangePasswordOpen] = React.useState(false);

  const { data: profile, isLoading: isLoadingProfile } = useGetProfile();
  const changeInformationMutation = useChangeInformation();

  const [formData, setFormData] = React.useState({
    username: "",
    menuItemId: 0,
  });

  // Sync formData with profile data when loaded
  React.useEffect(() => {
    if (profile) {
      setFormData({
        username: profile.username || "",
        menuItemId: profile.menuItemId || 0,
      });
    }
  }, [profile]);

  if (isLoadingProfile) {
    return <APageLoading />;
  }

  if (!profile) {
    return <div>No profile found</div>;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    changeInformationMutation.mutate({
      username: formData.username,
      menuItemId: formData.menuItemId,
    });
  };

  const tabs = [
    {
      value: "basicInfo",
      label: t("tabs.basicInfo"),
      content: (
        <OInformationSettingsTab
          handleSubmit={handleSubmit}
          profile={profile}
          formData={formData}
          setFormData={setFormData}
          isChangePasswordOpen={isChangePasswordOpen}
          setIsChangePasswordOpen={setIsChangePasswordOpen}
        />
      ),
    },
    {
      value: "managementSettings",
      label: t("tabs.managementSettings"),
      content: <OAlarmSettingsTab />,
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
    <div className="h-full min-h-screen bg-background overflow-hidden">
      <div className="h-full p-6 flex flex-col">
        <ATabs
          tabs={tabs}
          value={activeTab}
          onChange={setActiveTab}
          className="w-full flex-1 overflow-hidden"
          actionSlot={
            <AButton
              type="submit"
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-12 h-10"
              onClick={handleSubmit}
              loading={changeInformationMutation.isPending}
            >
              {t("buttons.register")}
            </AButton>
          }
        />

        <OChangePasswordDialog open={isChangePasswordOpen} onOpenChange={setIsChangePasswordOpen} />
      </div>
    </div>
  );
};
