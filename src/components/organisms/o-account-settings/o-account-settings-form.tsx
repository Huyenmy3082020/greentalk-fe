"use client";

import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { accountSettingsSchema, type AccountSettingsFormData } from "./o-account-settings-schema";
import { OAlarmSettingsTab } from "./o-alarm-settings-tab";
import { OChangePasswordDialog } from "./o-change-password-dialog";
import OInformationSettingsTab from "./o-information-settings-tab";

import type { EmailPointConfig } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { APageLoading } from "@/components/atoms/a-loading";
import { ATabs } from "@/components/atoms/a-tabs";
import { useI18nForm } from "@/hooks";
import { useChangeInformation } from "@/services/hooks/use-change-information";
import {
  useGetEmailPointConfig,
  usePostEmailPointConfig,
} from "@/services/hooks/use-config-account";
import { useGetProfile } from "@/services/hooks/use-get-profile";

export const OAccountSettingsForm = () => {
  const { t } = useTranslation("account");
  const [activeTab, setActiveTab] = React.useState("basicInfo");
  const [isChangePasswordOpen, setIsChangePasswordOpen] = React.useState(false);

  const { data: profile, isLoading: isLoadingProfile } = useGetProfile();
  const changeInformationMutation = useChangeInformation();
  const { data: emailPointConfig, isLoading: isLoadingEmailConfig } = useGetEmailPointConfig();
  const { mutate: updateEmailPointConfig, isPending: isUpdatingEmailConfig } =
    usePostEmailPointConfig();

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
        { email: "", startTime: 8, endTime: 15, daysOfWeek: [] },
        { email: "", startTime: 8, endTime: 15, daysOfWeek: [] },
        { email: "", startTime: 8, endTime: 15, daysOfWeek: [] },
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

  // Sync form with email config data when loaded
  React.useEffect(() => {
    if (emailPointConfig && emailPointConfig.emailAlertConfigList.length > 0) {
      // Always create 3 email configs (UI requirement)
      const emptyConfig = { email: "", startTime: 8, endTime: 15, daysOfWeek: [] };
      const transformedConfigs = [emptyConfig, emptyConfig, emptyConfig].map((defaultItem, idx) => {
        const apiItem = emailPointConfig.emailAlertConfigList[idx];
        if (!apiItem) return defaultItem; // Keep empty if no API data for this position

        return {
          email: apiItem.emailAddress,
          startTime: apiItem.fromSendTime,
          endTime: apiItem.toSendTime,
          daysOfWeek: [
            apiItem.useDay.SUNDAY ? 0 : -1,
            apiItem.useDay.MONDAY ? 1 : -1,
            apiItem.useDay.TUESDAY ? 2 : -1,
            apiItem.useDay.WEDNESDAY ? 3 : -1,
            apiItem.useDay.THURSDAY ? 4 : -1,
            apiItem.useDay.FRIDAY ? 5 : -1,
            apiItem.useDay.SATURDAY ? 6 : -1,
          ].filter((day) => day !== -1),
        };
      });

      form.setValue("popupEnabled", emailPointConfig.userPopupEffective);
      form.setValue("emailConfigs", transformedConfigs);
    }
  }, [emailPointConfig, form]);

  if (isLoadingProfile || isLoadingEmailConfig) {
    return <APageLoading />;
  }

  if (!profile) {
    return <div>No profile found</div>;
  }

  const handleSubmit = form.handleSubmit((data) => {
    switch (activeTab) {
      case "basicInfo":
        // Update basic information (username and initial screen)
        changeInformationMutation.mutate({
          username: data.username,
          menuItemId: data.menuItemId,
        });
        break;

      case "managementSettings": {
        // Transform form data to API payload for email alarm settings
        const emailPayload: EmailPointConfig = {
          userPopupEffective: data.popupEnabled,
          emailAlertConfigList: data.emailConfigs.map((config) => ({
            emailAddress: config.email,
            fromSendTime: config.startTime,
            toSendTime: config.endTime,
            useDay: {
              MONDAY: config.daysOfWeek.includes(1),
              TUESDAY: config.daysOfWeek.includes(2),
              WEDNESDAY: config.daysOfWeek.includes(3),
              THURSDAY: config.daysOfWeek.includes(4),
              FRIDAY: config.daysOfWeek.includes(5),
              SATURDAY: config.daysOfWeek.includes(6),
              SUNDAY: config.daysOfWeek.includes(0),
            },
            // useHoliday: "0",
            // useHolidayFlg: "0",
            // holidayGroupId: "1",
          })),
        };

        updateEmailPointConfig(emailPayload);
        break;
      }

      case "functionSettings":
        // TODO: Implement function settings API call
        // Will be added later
        break;

      default:
        break;
    }
  });

  const isSubmitting = changeInformationMutation.isPending || isUpdatingEmailConfig;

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
              loading={isSubmitting}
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
