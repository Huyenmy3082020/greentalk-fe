"use client";

import { Asterisk } from "lucide-react";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";

import { OAlarmSettingsTab } from "../o-account-settings/o-alarm-settings-tab";

import { OUserEditBasicTab } from "./o-user-edit-basic-tab";
import { userSchema, type UserFormData } from "./o-user-schema";

import type { ApiResponse, EmailPointConfig } from "@/types";
import type { AxiosError } from "axios";

import { AButton } from "@/components/atoms/a-button";
import { ATabs } from "@/components/atoms/a-tabs";
import { Caption } from "@/components/atoms/a-typography";
import { useI18nForm } from "@/hooks";
import { ROUTES, getSearchParamValue } from "@/lib/configs";
import { ROLE } from "@/lib/constants/role";
import { applyServerFieldError } from "@/lib/helpers";
import { notification } from "@/lib/notification";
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

  const schema = useMemo(() => userSchema(t), [t]);

  // Get mutations from hook
  const { createUser, updateUser, isCreatingUser, isUpdatingUser } = useUserMutations();
  const { data: userDetail } = useUserDetailQuery(uid || "");
  const { data: emailConfig } = useEmailConfigQuery(uid || "");

  const isSubmitting = isCreatingUser || isUpdatingUser;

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
   * Build UserRequest payload from form data.
   * @param data - Form data containing user information.
   * @param isUpdate - If true, excludes userPasswd from payload.
   * @returns UserRequest payload object for API call.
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
   * Transform form email configs to API EmailPointConfig format.
   * @param data - Form data containing email configurations.
   * @returns EmailPointConfig object for API call.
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
   * Handle form submission for both basic settings and alarm settings.
   * CREATE MODE: Creates new user with email config in a single API call.
   * UPDATE MODE: Updates existing user with email config in a single API call.
   * @param event - Form submit event (handled by react-hook-form).
   * @returns Promise<void> - Navigates to user list on success.
   */
  const handleSubmit = form.handleSubmit(
    async (data) => {
      try {
        if (isUpdateMode && uid) {
          const userPayload = buildUserPayload(data, true);
          const emailPayload = buildEmailConfigPayload(data);
          await updateUser({ dto: { ...userPayload, emailConfig: emailPayload }, id: uid });
          navigate(ROUTES.DASHBOARD.UTILITY.USER_LIST);
        } else {
          const userPayload = buildUserPayload(data, false);
          const emailPayload = buildEmailConfigPayload(data);
          await createUser({ ...userPayload, emailConfig: emailPayload });
          navigate(ROUTES.DASHBOARD.UTILITY.USER_LIST);
        }
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse<null>>;
        const responseData = axiosError.response?.data;
        const invalidField = responseData?.invalidField as string | undefined;

        if (invalidField) {
          applyServerFieldError(
            form,
            invalidField,
            responseData?.message,
            [
              {
                pattern: /^emailAddress(\d+)$/,
                getFieldPath: (match) =>
                  `emailConfigs.${parseInt(match[1], 10) - 1}.email` as const,
                tab: "alarmSettings",
              },
              {
                pattern: /^userId$/,
                getFieldPath: () => "userId" as const,
                tab: "basicSettings",
              },
            ],
            setActiveTab,
          );
        }
      }
    },
    (errors) => {
      /**
       * Recursively find first error message from nested validation errors.
       * @param obj - Error object from react-hook-form.
       * @returns First error message string or undefined.
       */
      const getFirstErrorMessage = (obj: unknown): string | undefined => {
        if (!obj || typeof obj !== "object") return undefined;
        const record = obj as Record<string, unknown>;
        if (typeof record.message === "string") return record.message;
        for (const value of Object.values(record)) {
          const msg = getFirstErrorMessage(value);
          if (msg) return msg;
        }
        return undefined;
      };

      const message = getFirstErrorMessage(errors);
      if (message) {
        notification.error(message);
      }
    },
  );

  const tabs = [
    {
      value: "basicSettings",
      label: tUser("tabs.basicSettings"),
      content: <OUserEditBasicTab form={form} mode={isUpdateMode ? "update" : "create"} />,
    },
    {
      value: "alarmSettings",
      label: tAccount("tabs.managementSettings"),
      content: <OAlarmSettingsTab form={form} />,
    },
  ];

  return (
    <div className="h-screen bg-slate-50">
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
      <div className="flex flex-col">
        <ATabs
          tabs={tabs}
          value={activeTab}
          onChange={setActiveTab}
          className="w-full flex-1 gap-0 overflow-hidden"
        />
      </div>
      {/* Action buttons footer */}
      <div className="pt-8 pb-2">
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
