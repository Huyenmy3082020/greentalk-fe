"use client";

import { Asterisk } from "lucide-react";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";

import { OAlarmSettingsTab } from "../o-account-settings/o-alarm-settings-tab";

import { OUserEditBasicTab } from "./o-user-edit-basic-tab";
import { userSchema, type UserFormData } from "./o-user-schema";

import type { EmailPointConfig } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { ATabs } from "@/components/atoms/a-tabs";
import { Caption } from "@/components/atoms/a-typography";
import { useI18nForm } from "@/hooks";
import { ROUTES } from "@/lib/configs";
import { ROLE } from "@/lib/constants/role";
import { getSearchParamValue } from "@/lib/search-params";
import { cn } from "@/lib/utils";
import {
  useEmailConfigQuery,
  useUserDetailQuery,
  useUserMutations,
} from "@/services/hooks/use-list-user";

export const OUserEdit = () => {
  const { t } = useTranslation("common");
  const { t: tUser } = useTranslation("user");
  const { t: tAccount } = useTranslation("account");
  const { search } = useLocation();
  const navigate = useNavigate();
  const uid = getSearchParamValue(search, "uid");
  const isUpdateMode = Boolean(uid);

  const [activeTab, setActiveTab] = React.useState("basicSettings");

  // Track registration step for create mode
  // Step 1: basicSettings (user not created yet)
  // Step 2: alarmSettings (user created, now configuring email)
  const [registrationStep, setRegistrationStep] = React.useState<1 | 2>(1);

  // Store the created user ID for step 2
  const [createdUserId, setCreatedUserId] = React.useState<string | null>(null);

  const schema = useMemo(() => userSchema(t), [t]);

  // Get mutations from hook
  const {
    createUser,
    updateUser,
    updateEmailConfig,
    isCreatingUser,
    isUpdatingUser,
    isUpdatingEmailConfig,
  } = useUserMutations();
  const { data: userDetail } = useUserDetailQuery(uid || "");

  const { data: emailConfig } = useEmailConfigQuery(uid || "");

  const isSubmitting = isCreatingUser || isUpdatingUser || isUpdatingEmailConfig;

  // Initialize form with useI18nForm
  const form = useI18nForm<UserFormData>({
    schema,
    mode: "onChange",
    defaultValues: {
      userId: "",
      userName: "",
      password: "greentalk",
      userType: String(ROLE.USER),
      selectedGroups: [],
      selectedMenus: [],
      menuItemId: [],
      groupId: [],
      popupEnabled: true,
      emailConfigs: [
        { email: "", startTime: 0, endTime: 0, daysOfWeek: [] },
        { email: "", startTime: 0, endTime: 0, daysOfWeek: [] },
        { email: "", startTime: 0, endTime: 0, daysOfWeek: [] },
      ],
    },
  });

  // Populate form with user detail data
  React.useEffect(() => {
    if (userDetail) {
      // Use emailConfig if available, otherwise use empty array
      const emailAlertList = emailConfig?.emailAlertConfigList || [];

      const emailConfigs = emailAlertList.map((config) => {
        const daysOfWeek: number[] = [];
        if (config.useDay.SUNDAY) daysOfWeek.push(0);
        if (config.useDay.MONDAY) daysOfWeek.push(1);
        if (config.useDay.TUESDAY) daysOfWeek.push(2);
        if (config.useDay.WEDNESDAY) daysOfWeek.push(3);
        if (config.useDay.THURSDAY) daysOfWeek.push(4);
        if (config.useDay.FRIDAY) daysOfWeek.push(5);
        if (config.useDay.SATURDAY) daysOfWeek.push(6);

        return {
          email: config.emailAddress,
          startTime: config.fromSendTime,
          endTime: config.toSendTime,
          daysOfWeek,
        };
      });

      while (emailConfigs.length < 3) {
        emailConfigs.push({ email: "", startTime: 0, endTime: 0, daysOfWeek: [] });
      }

      form.reset({
        userId: userDetail.userId,
        userName: userDetail.userName,
        password: "greentalk",
        userType: String(userDetail.userType),
        selectedGroups: (userDetail.groupIds || []).map(String),
        selectedMenus: (userDetail.menuItemIds || []).map(String),
        menuItemId: userDetail.menuItemIds || [],
        groupId: userDetail.groupIds || [],
        popupEnabled: emailConfig?.userPopupEffective ?? true,
        emailConfigs: emailConfigs.slice(0, 3) as [
          { email: string; startTime: number; endTime: number; daysOfWeek: number[] },
          { email: string; startTime: number; endTime: number; daysOfWeek: number[] },
          { email: string; startTime: number; endTime: number; daysOfWeek: number[] },
        ],
      });
    }
  }, [userDetail, emailConfig, form]);

  const handleCancel = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.USER_LIST);
  };

  /**
   * Build UserRequest payload from form data
   * @param data - Form data
   * @param isUpdate - If true, excludes userPasswd from payload
   */
  const buildUserPayload = (data: UserFormData, isUpdate = false) => {
    const basePayload = {
      userId: data.userId,
      userName: data.userName,
      userType: Number(data.userType),
      menuItemIds: data.menuItemId,
      groupIds: data.selectedGroups.map(Number),
    };

    // Include password only for create requests
    if (isUpdate) {
      return basePayload;
    }

    return {
      ...basePayload,
      userPasswd: data.password,
    };
  };

  /**
   * Transform form email configs to API EmailPointConfig format
   */
  const buildEmailConfigPayload = (data: UserFormData): EmailPointConfig => ({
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
  });

  /**
   * Handle form submission based on mode and active tab.
   * CREATE MODE (2-step process):
   *   Step 1: Basic tab -> createUser API -> auto switch to alarm tab
   *   Step 2: Alarm tab -> updateEmailConfig API -> navigate to list
   * UPDATE MODE:
   *   Basic tab -> updateUser API -> navigate to list
   *   Alarm tab -> updateEmailConfig API -> navigate to list
   * @param data
   * Form data containing user info, groups, menus, and email configs
   * @returns
   * Promise<void> - Navigates to user list on success or switches tab in create mode
   */
  const handleSubmit = form.handleSubmit(async (data) => {
    try {
      if (isUpdateMode && uid) {
        if (activeTab === "basicSettings") {
          const userPayload = buildUserPayload(data, true);
          await updateUser({ dto: userPayload, id: uid });
        } else if (activeTab === "alarmSettings") {
          const emailPayload = buildEmailConfigPayload(data);
          await updateEmailConfig({ id: uid, payload: emailPayload });
        }
        navigate(ROUTES.DASHBOARD.UTILITY.USER_LIST);
      } else {
        if (registrationStep === 1 && activeTab === "basicSettings") {
          const userPayload = buildUserPayload(data, false);
          await createUser(userPayload);
          setCreatedUserId(data.userId);
          setRegistrationStep(2);
          setActiveTab("alarmSettings");
        } else if (registrationStep === 2 && activeTab === "alarmSettings") {
          const emailPayload = buildEmailConfigPayload(data);
          const userIdForEmailConfig = createdUserId || data.userId;
          await updateEmailConfig({
            id: userIdForEmailConfig,
            payload: emailPayload,
          });
          navigate(ROUTES.DASHBOARD.UTILITY.USER_LIST);
        }
      }
    } catch (error) {
      console.log("error", error);
    }
  });

  // Determine tab disabled states
  const isBasicTabDisabled = !isUpdateMode && registrationStep === 2;
  const isAlarmTabDisabled = !isUpdateMode && registrationStep === 1;

  const tabs = [
    {
      value: "basicSettings",
      label: tUser("tabs.basicSettings"),
      content: <OUserEditBasicTab form={form} mode={isUpdateMode ? "update" : "create"} />,
      disabled: isBasicTabDisabled,
    },
    {
      value: "alarmSettings",
      label: tAccount("tabs.managementSettings"),
      content: <OAlarmSettingsTab form={form} />,
      disabled: isAlarmTabDisabled,
    },
  ];

  return (
    <div className="h-screen bg-slate-50 overflow-auto">
      <Caption>
        {isUpdateMode ? (
          <>{tUser("caption.updateUserBefore")}</>
        ) : (
          <>
            {tUser("caption.registerUserBefore")}
            <Asterisk className="size-4 text-red-500 bg-inherit inline" />
            {tUser("caption.registerUserAfter")}
          </>
        )}
      </Caption>
      <div className="flex flex-col min-h-full">
        <ATabs
          tabs={tabs}
          value={activeTab}
          onChange={setActiveTab}
          className="w-full flex-1 gap-0 overflow-hidden"
        />
      </div>
      {/* Action buttons footer */}
      <div className="bottom-0 px-6 py-4">
        <div className="flex items-center justify-end gap-3">
          <AButton
            type="button"
            variant="outline"
            className={cn("px-8 h-10", "border-gray-300 hover:bg-gray-100")}
            onClick={handleCancel}
          >
            {t("button.cancel")}
          </AButton>
          <AButton
            type="button"
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 h-10"
            onClick={handleSubmit}
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            {isUpdateMode ? tUser("buttons.update") : tUser("buttons.register")}
          </AButton>
        </div>
      </div>
    </div>
  );
};
