"use client";

import React from "react";
import { useTranslation } from "react-i18next";

import { OChangePasswordDialog } from "./o-change-password-dialog";

import { AButton } from "@/components/atoms/a-button";
import { AInput } from "@/components/atoms/a-input";
import { APageLoading } from "@/components/atoms/a-loading";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ATabs } from "@/components/atoms/a-tabs";
import { Body2, Subtitle2 } from "@/components/atoms/a-typography";
import { ScrollArea } from "@/components/ui/scroll-area";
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

  // Generate initial screen items from menuList
  const initialScreenItems = React.useMemo(() => {
    if (!profile?.menuList) return [];

    return profile.menuList.flatMap((menu) =>
      menu.menuItemList.map((item) => ({
        id: item.menuItemId.toString(),
        value: item.menuItemId.toString(),
        label: item.menuItemName,
      })),
    );
  }, [profile]);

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
        <div className="py-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* User ID - Read Only */}
            <div className="flex items-center gap-4">
              <Subtitle2 className="min-w-[140px] text-foreground">{t("fields.userId")}</Subtitle2>
              <div className="flex-1 max-w-full">
                <div className="flex h-10 items-center">
                  <Body2 className="text-foreground">{profile.userId}</Body2>
                </div>
              </div>
            </div>

            {/* User Type - Read Only */}
            <div className="flex items-center gap-4">
              <Subtitle2 className="min-w-[140px] text-foreground">
                {t("fields.userType")}
              </Subtitle2>
              <div className="flex-1 max-w-full">
                <div className="flex h-10 items-center">
                  <Body2 className="text-foreground">{profile.userTypeName}</Body2>
                </div>
              </div>
            </div>

            {/* User Name Editable */}
            <div className="flex items-center gap-4">
              <Subtitle2 className="min-w-[140px] text-foreground">
                {t("fields.userName")}
              </Subtitle2>
              <div className="flex-1 max-w-full">
                <AInput
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  variant="lg"
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex items-center gap-4">
              <Subtitle2 className="min-w-[140px] text-foreground">
                {t("fields.password")}
              </Subtitle2>
              <div className="flex flex-1 max-w-full gap-3">
                <AInput
                  type="password"
                  value="••••••••••••"
                  readOnly
                  className="flex-1"
                  variant="lg"
                />
                <AButton
                  type="button"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 h-10"
                  onClick={() => setIsChangePasswordOpen(true)}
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
                    value={formData.menuItemId.toString()}
                    onValueChange={(value) =>
                      setFormData({ ...formData, menuItemId: parseInt(value, 10) })
                    }
                    items={initialScreenItems}
                    variant="vertical"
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
