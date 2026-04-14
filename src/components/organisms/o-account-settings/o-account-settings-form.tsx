"use client";

import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { accountSettingsSchema, type AccountSettingsFormData } from "./o-account-settings-schema";
import { OAlarmSettingsTab } from "./o-alarm-settings-tab";
import { OChangePasswordDialog } from "./o-change-password-dialog";
import { OFunctionSettingsTab, type FunctionSettingsState } from "./o-function-settings-tab";
import OInformationSettingsTab from "./o-information-settings-tab";

import type { AxiosError } from "axios";

import { AButton } from "@/components/atoms/a-button";
import { APageLoading } from "@/components/atoms/a-loading";
import { ATabs } from "@/components/atoms/a-tabs";
import { useI18nForm } from "@/hooks";
// import { notification } from "@/lib/notification";
import { applyServerFieldError } from "@/lib/helpers";
import { useChangeInformation } from "@/services/hooks/use-change-information";
import {
  useGetEmailPointConfig,
  usePostEmailPointConfig,
  usePostPointConfig,
  // usePostFavoritePointConfig,
  // usePostSimpleGraphPointConfig,
} from "@/services/hooks/use-config-account";
import { useGetProfile } from "@/services/hooks/use-get-profile";
import { useAuthStore, usePointSelectStore } from "@/stores";
import {
  MenuId,
  SectionToMenuId,
  type ApiResponse,
  type EmailPointConfig,
  type PointConfigRequest,
} from "@/types";

export const OAccountSettingsForm = () => {
  const { t } = useTranslation("account");
  const [activeTab, setActiveTab] = React.useState("basicInfo");
  const [isChangePasswordOpen, setIsChangePasswordOpen] = React.useState(false);

  const { data: profile, isLoading: isLoadingProfile, refetch: refetchProfile } = useGetProfile();
  const setUser = useAuthStore((state) => state.setUser);
  const changeInformationMutation = useChangeInformation();
  const { data: emailPointConfig, isLoading: isLoadingEmailConfig } = useGetEmailPointConfig();
  const { mutateAsync: updateEmailPointConfigAsync, isPending: isUpdatingEmailConfig } =
    usePostEmailPointConfig();
  // const { mutateAsync: postFavoritePointConfigAsync, isPending: isPostingFavoriteConfig } =
  //   usePostFavoritePointConfig();
  // const { mutateAsync: postSimpleGraphPointConfigAsync, isPending: isPostingSimpleGraphConfig } =
  //   usePostSimpleGraphPointConfig();
  const { mutateAsync: postPointConfigAsync, isPending: isPostingPointConfig } =
    usePostPointConfig();

  // State for function settings (pending selections from dialogs)
  const [functionSettingsState, setFunctionSettingsState] = React.useState<FunctionSettingsState>({
    favoritePoints: {},
    simpleGraphPoints: [],
    queryDataMap: {},
  });

  const addPointsByScreen = usePointSelectStore((s) => s.addPointsByScreen);

  // Create memoized schema for i18n support
  const schema = useMemo(() => accountSettingsSchema(t), [t]);

  // Initialize form with useI18nForm
  const form = useI18nForm<AccountSettingsFormData>({
    schema,
    mode: "onChange",
    defaultValues: {
      username: "",
      menuItemId: 0,
      popupEnabled: true,
      emailConfigs: [
        { email: "", startTime: 0, endTime: 0, daysOfWeek: [] },
        { email: "", startTime: 0, endTime: 0, daysOfWeek: [] },
        { email: "", startTime: 0, endTime: 0, daysOfWeek: [] },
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
      const emptyConfig = { email: "", startTime: 0, endTime: 0, daysOfWeek: [] };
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
    return <div>{t("noProfile")}</div>;
  }

  // Handler for basicInfo tab — only validates basicInfo fields
  const handleBasicInfoSubmit = async () => {
    const isValid = await form.trigger(["username", "menuItemId"]);
    if (!isValid) return;

    const data = form.getValues();
    await changeInformationMutation.mutateAsync({
      username: data.username,
      menuItemId: data.menuItemId,
    });
    form.resetField("username", { defaultValue: data.username });
    form.resetField("menuItemId", { defaultValue: data.menuItemId });
    const { data: updatedProfile } = await refetchProfile();
    if (updatedProfile) {
      setUser(updatedProfile);
    }
  };

  // Handler for managementSettings tab — only validates alarm fields
  const handleManagementSettingsSubmit = async () => {
    const isValid = await form.trigger(["popupEnabled", "emailConfigs"]);
    if (!isValid) return;

    const data = form.getValues();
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
      })),
    };

    try {
      await updateEmailPointConfigAsync(emailPayload);
      form.resetField("popupEnabled", { defaultValue: data.popupEnabled });
      form.resetField("emailConfigs", { defaultValue: data.emailConfigs });
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse<null>>;
      const responseData = axiosError.response?.data;
      const invalidField = responseData?.invalidField as string | undefined;

      if (invalidField) {
        applyServerFieldError(
          form,
          invalidField,
          responseData?.message || t("alarmSettings.validation.serverError"),
          [
            {
              pattern: /^emailAddress(\d+)$/,
              getFieldPath: (match) => `emailConfigs.${parseInt(match[1], 10) - 1}.email` as const,
            },
          ],
        );
      }
    }
  };

  // Handler for functionSettings tab
  const handleFunctionSettingsSubmit = async () => {
    // Always collect all data and call API on every button click
    let allRequests: PointConfigRequest[] = [];

    // Collect all favorite points requests
    const favoriteRequests = Object.entries(functionSettingsState.favoritePoints).flatMap(
      ([sectionId, pointIds]) => {
        const menuId = SectionToMenuId[sectionId];
        if (!menuId) return [];

        return pointIds
          .map((pointIdStr) => {
            const pointId = parseInt(pointIdStr, 10);
            if (isNaN(pointId)) return null;
            return { pointId, menuItemId: menuId };
          })
          .filter((req): req is PointConfigRequest => req !== null);
      },
    );
    allRequests = [...allRequests, ...favoriteRequests];

    // Collect all simple graph requests
    const simpleGraphRequests = functionSettingsState.simpleGraphPoints
      .map((pointIdStr) => {
        const pointId = parseInt(pointIdStr, 10);
        if (isNaN(pointId)) return null;
        return { pointId, menuItemId: MenuId.SIMPLE_GRAPH };
      })
      .filter((req) => req !== null);
    allRequests = [...allRequests, ...simpleGraphRequests];

    // Always call API (even with empty array to clear all points if needed)
    await postPointConfigAsync(allRequests);
    const { queryDataMap } = functionSettingsState;
    Object.entries(functionSettingsState.favoritePoints).forEach(([sectionId, pointIds]) => {
      const menuId = SectionToMenuId[sectionId];
      if (!menuId) return;

      const sectionPoints = queryDataMap[sectionId] || [];
      const points = pointIds
        .map((id) => sectionPoints.find((p) => String(p.pointId) === id))
        .filter(Boolean)
        .map((p) => ({
          pointId: p!.pointId,
          pointName: p!.pointName,
          unitName: p!.unitName,
          menuItemId: p!.menuItemId,
          isFavorite: true,
        }));

      addPointsByScreen(menuId, points, true);
    });
  };

  // Get submit handler and loading state based on active tab
  const getSubmitConfig = () => {
    switch (activeTab) {
      case "basicInfo":
        return {
          handler: handleBasicInfoSubmit,
          isLoading: changeInformationMutation.isPending,
        };
      case "managementSettings":
        return {
          handler: handleManagementSettingsSubmit,
          isLoading: isUpdatingEmailConfig,
        };
      case "functionSettings":
        return {
          handler: handleFunctionSettingsSubmit,
          isLoading: isPostingPointConfig,
        };
      default:
        return {
          handler: handleBasicInfoSubmit,
          isLoading: false,
        };
    }
  };

  const { handler: activeHandler, isLoading: isSubmitting } = getSubmitConfig();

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
        <OFunctionSettingsTab
          onStateChange={setFunctionSettingsState}
          initialState={functionSettingsState}
        />
      ),
    },
  ];

  return (
    <div className="h-screen bg-background">
      <div className="flex flex-col min-h-full">
        <ATabs
          tabs={tabs}
          value={activeTab}
          onChange={setActiveTab}
          className="w-full flex-1 gap-0 overflow-hidden"
          actionSlot={
            <AButton
              type="button"
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-12 h-10"
              onClick={activeHandler}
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
