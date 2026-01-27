"use client";

import { Asterisk } from "lucide-react";
import { useMemo } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { UserFormData } from "./o-user-schema";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ACheckboxTree, type CheckboxTreeItem } from "@/components/atoms/a-checkbox-tree";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { AScrollArea } from "@/components/atoms/a-scroll-area";
import { ASelect } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { MInputPassword } from "@/components/molecules/m-input-password";
import { Field, FieldError } from "@/components/ui/field";
import { ROUTE_TITLE_KEY_BY_MENU_ITEM_ID } from "@/lib/configs/routes";
import { UserRole, USER_ROLE_LABELS } from "@/lib/constants/role";
import { useAuthStore } from "@/stores";

// Mock data creators with nested structure
const getMockGroups = (t: (key: string) => string): CheckboxTreeItem[] => [
  {
    id: "1",
    label: t("mock.groups.default"),
    children: [
      { id: "1-1", label: t("mock.groups.subDefault") + "1" },
      { id: "1-2", label: t("mock.groups.subDefault") + "2" },
      { id: "1-3", label: t("mock.groups.subDefault") + "3" },
      { id: "1-4", label: t("mock.groups.subDefault") + "4" },
    ],
  },
  { id: "2", label: t("mock.groups.test1") },
  { id: "3", label: t("mock.groups.test2") },
  { id: "4", label: t("mock.groups.test3") },
];

// User type options for dropdown
const getUserTypeOptions = (t: (key: string) => string) => [
  //   { value: String(UserRole.ADMINISTRATOR), label: t(USER_ROLE_LABELS[UserRole.ADMINISTRATOR]) },
  { value: String(UserRole.SUPER_USER), label: t(USER_ROLE_LABELS[UserRole.SUPER_USER]) },
  { value: String(UserRole.USER), label: t(USER_ROLE_LABELS[UserRole.USER]) },
  //   { value: String(UserRole.SIMPLE_USER), label: t(USER_ROLE_LABELS[UserRole.SIMPLE_USER]) },
];

interface OUserEditBasicTabProps {
  form: UseFormReturn<UserFormData>;
}

export const OUserEditBasicTab = ({ form }: OUserEditBasicTabProps) => {
  const { t: tCommon, i18n } = useTranslation("common");
  const { t: tUser } = useTranslation("user");
  const routes = useAuthStore((s) => s.routes);

  const groups = useMemo(() => getMockGroups(tUser), [tUser]);
  const menus = useMemo(() => {
    return routes
      ?.flatMap((menu) => menu.menuItemList)
      .map((item) => ({
        id: String(item.menuItemId),
        name: (() => {
          const titleKey = ROUTE_TITLE_KEY_BY_MENU_ITEM_ID[item.menuItemId];
          if (!titleKey) return item.menuItemName;
          return i18n.exists(titleKey, { ns: "common" }) ? tCommon(titleKey) : item.menuItemName;
        })(),
      }))
      .sort((a, b) => Number(a.id) - Number(b.id));
  }, [routes, tCommon, i18n]);

  return (
    <div className="pt-4">
      <div className="grid grid-cols-2 gap-4 py-4">
        <div className="bg-white rounded-xl p-4 shadow-sm flex flex-col gap-6 h-full">
          {/* User Info Section */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Subtitle1 className="text-foreground">{tUser("sections.userInfo")}</Subtitle1>
            </div>

            <div className="space-y-4">
              {/* User ID */}
              <Controller
                control={form.control}
                name="userId"
                render={({ field, fieldState }) => (
                  <div className="flex flex-col">
                    <AField data-invalid={fieldState.invalid} className="gap-1">
                      <AInput
                        {...field}
                        required
                        type="email"
                        placeholder={tUser("fields.userId")}
                        label={tUser("fields.userId")}
                        variant="lg"
                        classNames={{ wrapper: "pr-[1px]" }}
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                    </AField>
                  </div>
                )}
              />

              <Controller
                control={form.control}
                name="userName"
                render={({ field, fieldState }) => (
                  <div className="flex flex-col">
                    <AField data-invalid={fieldState.invalid} className="gap-1">
                      <AInput
                        {...field}
                        required
                        placeholder={tUser("fields.userName")}
                        label={tUser("fields.userName")}
                        variant="lg"
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                    </AField>
                  </div>
                )}
              />

              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-1">
                    <MInputPassword
                      {...field}
                      readOnly
                      value={field.value}
                      onChange={field.onChange}
                      placeholder={tUser("fields.password")}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      label={tUser("fields.password")}
                      required
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="userType"
                render={({ field, fieldState }) => (
                  <div className="flex flex-col">
                    <AField data-invalid={fieldState.invalid} className="gap-1">
                      <ASelect
                        required
                        id="userType"
                        options={getUserTypeOptions(tCommon)}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder={tUser("fields.userType")}
                        label={tUser("fields.userType")}
                        size="lg"
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                    </AField>
                  </div>
                )}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 h-full">
          {/* Selectable Groups Section */}
          <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col gap-4 h-full">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Asterisk className="size-4 text-red-500 bg-inherit" />
                <Subtitle1 className="text-foreground">
                  {tUser("sections.selectableGroups")}
                </Subtitle1>
              </div>

              <Controller
                control={form.control}
                name="selectedGroups"
                render={({ field }) => {
                  // Helper to get all IDs from tree
                  const getAllIds = (items: CheckboxTreeItem[]): string[] => {
                    const ids: string[] = [];
                    items.forEach((item) => {
                      ids.push(item.id);
                      if (item.children) {
                        ids.push(...getAllIds(item.children));
                      }
                    });
                    return ids;
                  };

                  const allIds = getAllIds(groups);
                  const isAllSelected =
                    allIds.length > 0 && allIds.every((id) => field.value?.includes(id));

                  return (
                    <button
                      type="button"
                      onClick={() => {
                        if (isAllSelected) {
                          field.onChange([]);
                        } else {
                          field.onChange(allIds);
                        }
                      }}
                      className="text-sm text-primary hover:underline font-medium"
                    >
                      一括設定
                    </button>
                  );
                }}
              />
            </div>

            <Controller
              control={form.control}
              name="selectedGroups"
              render={({ field }) => (
                <AScrollArea className="h-[200px] rounded-lg p-4">
                  <ACheckboxTree
                    items={groups}
                    value={field.value || []}
                    onChange={field.onChange}
                  />
                </AScrollArea>
              )}
            />
          </div>
        </div>
      </div>
      {/* Selectable Menus Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col gap-4 w-full">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Asterisk className="size-4 text-red-500 bg-inherit" />
            <Subtitle1 className="text-foreground">{tUser("sections.selectableMenus")}</Subtitle1>
          </div>

          <Controller
            control={form.control}
            name="selectedMenus"
            render={({ field }) => {
              const allMenuIds = menus?.map((m) => m.id) || [];
              const isAllSelected =
                allMenuIds.length > 0 && allMenuIds.every((id) => field.value?.includes(id));

              return (
                <button
                  type="button"
                  onClick={() => {
                    if (isAllSelected) {
                      field.onChange([]);
                    } else {
                      field.onChange(allMenuIds);
                    }
                  }}
                  className="text-sm text-primary hover:underline font-medium"
                >
                  一括設定
                </button>
              );
            }}
          />
        </div>

        <Controller
          control={form.control}
          name="selectedMenus"
          render={({ field }) => (
            <AScrollArea className="h-[200px] rounded-lg p-4">
              <div className="flex flex-col gap-3">
                {menus?.map((menu) => {
                  const checked = field.value?.includes(menu.id);
                  return (
                    <ACheckbox
                      key={menu.id}
                      id={`menu-${menu.id}`}
                      label={menu.name}
                      checked={checked}
                      onCheckedChange={() => {
                        const newValue = checked
                          ? field.value.filter((id: string) => id !== menu.id)
                          : [...(field.value || []), menu.id];
                        field.onChange(newValue);
                      }}
                    />
                  );
                })}
              </div>
            </AScrollArea>
          )}
        />
      </div>
    </div>
  );
};
