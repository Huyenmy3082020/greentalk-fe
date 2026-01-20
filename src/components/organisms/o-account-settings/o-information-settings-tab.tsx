"use client";
import React from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { AccountSettingsFormData } from "./o-account-settings-schema";
import type { Profile } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { AScrollArea } from "@/components/atoms/a-scroll-area";
import { Body2, Subtitle1, Subtitle2 } from "@/components/atoms/a-typography";
import { ROUTE_TITLE_KEY_BY_MENU_ITEM_ID } from "@/lib/configs/routes";

export interface PropsOInformationSettingsTab {
  form: UseFormReturn<AccountSettingsFormData>;
  profile: Profile;
  setIsChangePasswordOpen: (open: boolean) => void;
}

const OInformationSettingsTab = ({
  form,
  profile,
  setIsChangePasswordOpen,
}: PropsOInformationSettingsTab) => {
  const { t } = useTranslation("account");
  const { t: tCommon, i18n } = useTranslation("common");

  // Generate initial screen items from menuList
  const initialScreenItems = React.useMemo(() => {
    if (!profile?.menuList) return [];

    return profile.menuList.flatMap((menu) =>
      menu.menuItemList.map((item) => ({
        id: item.menuItemId.toString(),
        value: item.menuItemId.toString(),
        label: (() => {
          const titleKey = ROUTE_TITLE_KEY_BY_MENU_ITEM_ID[item.menuItemId];
          if (!titleKey) return item.menuItemName;
          return i18n.exists(titleKey, { ns: "common" }) ? tCommon(titleKey) : item.menuItemName;
        })(),
      })),
    );
  }, [profile, i18n, tCommon]);

  return (
    <div className="py-8">
      <form className="space-y-6">
        {/* User ID - Read Only */}
        <div className="flex items-center gap-4 mb-[6px]">
          <Subtitle2 className="min-w-[140px] text-foreground">{t("fields.userId")}</Subtitle2>
          <div className="flex-1 max-w-full">
            <div className="flex h-10 items-center">
              <Body2 className="text-foreground">{profile.userId}</Body2>
            </div>
          </div>
        </div>

        {/* User Type - Read Only */}
        <div className="flex items-center gap-4 mb-[6px]">
          <Subtitle2 className="min-w-[140px] text-foreground">{t("fields.userType")}</Subtitle2>
          <div className="flex-1 max-w-full">
            <div className="flex h-10 items-center">
              <Body2 className="text-foreground">{profile.userTypeName}</Body2>
            </div>
          </div>
        </div>

        {/* User Name Editable */}
        <div className="flex items-center gap-4 mb-[6px]">
          <Subtitle2 className="min-w-[140px] text-foreground">{t("fields.userName")}</Subtitle2>
          <div className="flex-1 max-w-full">
            <Controller
              name="username"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid} className="gap-1">
                  <AInput
                    type="text"
                    id="username"
                    placeholder={t("fields.userName")}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    aria-invalid={fieldState.invalid}
                    variant="lg"
                  />
                  {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                </AField>
              )}
            />
          </div>
        </div>

        {/* Password */}
        <div className="flex items-center gap-4 mb-[6px]">
          <Subtitle2 className="min-w-[140px] text-foreground">{t("fields.password")}</Subtitle2>
          <div className="flex flex-1 items-end max-w-full gap-3">
            <AInput
              type="password"
              value="••••••••••••"
              readOnly
              className="flex-1 cursor-default select-none hover:border-input focus-visible:ring-0 focus-visible:border-input shadow-[0_4px_2px_0_rgba(0,0,0,0.07)] !border-t-transparent !border-x-transparent"
              variant="lg"
              tabIndex={-1}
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
        <div className="flex flex-col gap-4 mt-8">
          <Subtitle1 className="min-w-[140px] text-foreground">
            {t("fields.initialScreen")}
          </Subtitle1>
          <div className="flex-1 max-w-full">
            <Controller
              name="menuItemId"
              control={form.control}
              render={({ field }) => (
                <AScrollArea
                  className="h-[280px] border rounded-lg p-4"
                  scrollToId={field.value.toString()}
                >
                  <ARadioGroup
                    value={field.value.toString()}
                    onValueChange={(value) => field.onChange(parseInt(value, 10))}
                    items={initialScreenItems}
                    variant="vertical"
                  />
                </AScrollArea>
              )}
            />
          </div>
        </div>
      </form>
    </div>
  );
};

export default OInformationSettingsTab;
