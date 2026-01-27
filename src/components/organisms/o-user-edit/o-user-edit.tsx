"use client";

import { Asterisk } from "lucide-react";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { OAlarmSettingsTab } from "../o-account-settings/o-alarm-settings-tab";

import { OUserEditBasicTab } from "./o-user-edit-basic-tab";
import { userSchema, type UserFormData } from "./o-user-schema";

import { AButton } from "@/components/atoms/a-button";
import { ATabs } from "@/components/atoms/a-tabs";
import { Caption } from "@/components/atoms/a-typography";
import { useI18nForm } from "@/hooks";
import { UserRole } from "@/lib/constants/role";
import { cn } from "@/lib/utils";

export const OUserEdit = () => {
  const { t } = useTranslation("common");
  const { t: tUser } = useTranslation("user");

  const [activeTab, setActiveTab] = React.useState("basicSettings");

  const schema = useMemo(() => userSchema(t), [t]);

  // Initialize form with useI18nForm
  const form = useI18nForm<UserFormData>({
    schema,
    mode: "onChange",
    defaultValues: {
      userId: "",
      userName: "",
      password: "greentalk",
      userType: String(UserRole.USER),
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

  const handleCancel = () => {
    // Navigate back or reset form
    window.history.back();
  };

  const handleSubmit = form.handleSubmit((data) => {
    // TODO: Call API to save user
    console.log("Submit user data:", data);
  });

  const tabs = [
    {
      value: "basicSettings",
      label: tUser("tabs.basicSettings"),
      content: <OUserEditBasicTab form={form} />,
    },
    {
      value: "alarmSettings",
      label: tUser("tabs.alarmSettings"),
      content: <OAlarmSettingsTab form={form} />,
    },
  ];

  return (
    <div className="h-screen bg-slate-50 overflow-auto">
      <Caption>
        GreenTALKユーザーを登録します。 必須項目(
        <Asterisk className="size-4 text-red-500 bg-inherit inline" />
        )に記入後、「登録」ボタンを押してください。
      </Caption>
      <div className="flex flex-col min-h-full">
        <ATabs
          tabs={tabs}
          value={activeTab}
          onChange={setActiveTab}
          className="w-full flex-1 gap-0 overflow-hidden"
          actionSlot={
            <div className="flex items-center gap-3">
              <AButton
                type="button"
                variant="outline"
                className={cn("px-8 h-10", "border-gray-300 hover:bg-gray-100")}
                onClick={handleCancel}
              >
                {tUser("buttons.cancel")}
              </AButton>
              <AButton
                type="button"
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 h-10"
                onClick={handleSubmit}
              >
                {tUser("buttons.register")}
              </AButton>
            </div>
          }
        />
      </div>
    </div>
  );
};
