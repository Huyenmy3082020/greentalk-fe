"use client";

import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { accountSettingsSchema, type AccountSettingsFormData } from "./o-account-settings-schema";
import { OAlarmSettingsTab } from "./o-alarm-settings-tab";
import { OChangePasswordDialog } from "./o-change-password-dialog";
import OInformationSettingsTab from "./o-information-settings-tab";

import { AButton } from "@/components/atoms/a-button";
import { APageLoading } from "@/components/atoms/a-loading";
import { ATabs } from "@/components/atoms/a-tabs";
import { useI18nForm } from "@/hooks";
import { useChangeInformation } from "@/services/hooks/use-change-information";
import { useGetProfile } from "@/services/hooks/use-get-profile";

export const OAccountSettingsForm = () => {
  const { t } = useTranslation("account");
  const [activeTab, setActiveTab] = React.useState("basicInfo");
  const [isChangePasswordOpen, setIsChangePasswordOpen] = React.useState(false);

  const { data: profile, isLoading: isLoadingProfile } = useGetProfile();
  const changeInformationMutation = useChangeInformation();

  // Create memoized schema for i18n support
  const schema = useMemo(() => accountSettingsSchema(t), [t]);

  // Initialize form with useI18nForm
  const form = useI18nForm<AccountSettingsFormData>({
    schema,
    defaultValues: {
      username: "",
      menuItemId: 0,
      popupEnabled: true,
      emailConfigs: [
        { email: "", startTime: "08:00", endTime: "15:00", daysOfWeek: [] },
        { email: "", startTime: "08:00", endTime: "15:00", daysOfWeek: [] },
        { email: "", startTime: "08:00", endTime: "15:00", daysOfWeek: [] },
      ],
    },
  });

  // Sync form with profile data when loaded
  React.useEffect(() => {
    if (profile) {
      form.reset({
        username: profile.username || "",
        menuItemId: profile.menuItemId || 0,
        popupEnabled: profile.userPopupEffective ?? true,
        emailConfigs: form.getValues("emailConfigs"),
      });
    }
  }, [profile, form]);

  if (isLoadingProfile) {
    return <APageLoading />;
  }

  if (!profile) {
    return <div>No profile found</div>;
  }

  const handleSubmit = form.handleSubmit((data) => {
    changeInformationMutation.mutate({
      username: data.username,
      menuItemId: data.menuItemId,
    });
  });

  const tabs = [
    {
      value: "basicInfo",
      label: t("tabs.basicInfo"),
      content: (
        <OInformationSettingsTab
          form={form}
          profile={profile}
          setIsChangePasswordOpen={setIsChangePasswordOpen}
        />
      ),
    },
    {
      value: "managementSettings",
      label: t("tabs.managementSettings"),
      content: <OAlarmSettingsTab form={form} />,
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
      <div className="h-full flex flex-col">
        <ATabs
          tabs={tabs}
          value={activeTab}
          onChange={setActiveTab}
          className="w-full flex-1 gap-0 overflow-hidden"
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
