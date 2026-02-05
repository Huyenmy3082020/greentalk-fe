"use client";

import { Asterisk } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { UserFormData } from "./o-user-schema";
import type { Menus, UserGroup } from "@/types";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ACheckboxTree, type CheckboxTreeItem } from "@/components/atoms/a-checkbox-tree";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { AScrollArea } from "@/components/atoms/a-scroll-area";
import { ASelect } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { MInputPassword } from "@/components/molecules/m-input-password";
import { ROUTE_TITLE_KEY_BY_MENU_ITEM_ID } from "@/lib/configs/routes";
import { ROLE, USER_ROLE_LABELS } from "@/lib/constants/role";
import { useMenuItemsQuery, useUserGroupsQuery } from "@/services/hooks/use-list-user";

/**
 * Recursively map UserGroup to CheckboxTreeItem
 * Handles nested subGroups structure from backend
 */
const mapUserGroupToTreeItem = (group: UserGroup): CheckboxTreeItem => {
  return {
    id: String(group.groupId),
    label: group.groupName,
    children:
      group.subGroups && group.subGroups.length > 0
        ? group.subGroups.map(mapUserGroupToTreeItem)
        : undefined,
  };
};

/**
 * Map backend menu item to UI format
 */
const mapMenuItemToUI = (
  item: Menus,
  tCommon: (key: string) => string,
  i18nExists: (key: string, options?: { ns: string }) => boolean,
) => {
  const titleKey = ROUTE_TITLE_KEY_BY_MENU_ITEM_ID[item.menuItemId];
  return {
    id: String(item.menuItemId),
    name:
      titleKey && i18nExists(titleKey, { ns: "common" }) ? tCommon(titleKey) : item.menuItemName,
  };
};

// User type options for dropdown
const getUserTypeOptions = (t: (key: string) => string) => [
  //   { value: String(ROLE.ADMINISTRATOR), label: t(USER_ROLE_LABELS[ROLE.ADMINISTRATOR]) },
  { value: String(ROLE.SUPER_USER), label: t(USER_ROLE_LABELS[ROLE.SUPER_USER]) },
  { value: String(ROLE.USER), label: t(USER_ROLE_LABELS[ROLE.USER]) },
  //   { value: String(ROLE.SIMPLE_USER), label: t(USER_ROLE_LABELS[ROLE.SIMPLE_USER]) },
];

interface OUserEditBasicTabProps {
  form: UseFormReturn<UserFormData>;
  /**
   * Mode of the form: 'create' for new user, 'update' for editing existing user
   * This helps differentiate behavior for future update user flow
   */
  mode?: "create" | "update";
  /**
   * Initial data for update mode (to be used in future implementation)
   */
  initialData?: Partial<UserFormData>;
}

export const OUserEditBasicTab = ({ form, mode }: OUserEditBasicTabProps) => {
  const { t: tCommon, i18n } = useTranslation("common");
  const { t: tUser } = useTranslation("user");
  const { data: groups } = useUserGroupsQuery();

  // Watch userType from form to trigger API refetch
  const selectedUserType = form.watch("userType");
  const userTypeNumber = selectedUserType ? Number(selectedUserType) : 0;

  // Fetch menu items based on selected user type
  const { data: menuItemsFromApi } = useMenuItemsQuery(userTypeNumber);

  // Check if current user is super user
  const isSuperUser = userTypeNumber === ROLE.SUPER_USER;

  // Map backend menu items to UI format
  const menus = useMemo(() => {
    if (!menuItemsFromApi) return [];

    // Handle both array and single object response
    const menuArray = Array.isArray(menuItemsFromApi) ? menuItemsFromApi : [menuItemsFromApi];
    return menuArray
      .map((item) => mapMenuItemToUI(item, tCommon, i18n.exists.bind(i18n)))
      .sort((a, b) => Number(a.id) - Number(b.id));
  }, [menuItemsFromApi, tCommon, i18n]);

  const prevUserTypeRef = useRef<number>(userTypeNumber);

  useEffect(() => {
    const userTypeChanged = prevUserTypeRef.current !== userTypeNumber;

    if (isSuperUser && menus.length > 0) {
      // Super User: always auto-select all menus
      const allMenuIds = menus.map((m) => m.id);
      form.setValue("selectedMenus", allMenuIds);
      form.setValue("menuItemId", allMenuIds.map(Number));
    } else if (!isSuperUser && userTypeNumber > 0 && userTypeChanged) {
      // Only reset to empty when userType actually changes (not on i18n/tab switch)
      form.setValue("selectedMenus", []);
      form.setValue("menuItemId", []);
    }

    // Update ref for next comparison
    prevUserTypeRef.current = userTypeNumber;
  }, [isSuperUser, menus, form, userTypeNumber]);

  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "selectedMenus" && !isSuperUser) {
        const selectedMenus = value.selectedMenus || [];
        form.setValue("menuItemId", selectedMenus.map(Number));
      }
    });
    return () => subscription.unsubscribe();
  }, [form, isSuperUser]);

  const treeData = useMemo(() => {
    if (!groups || groups.length === 0) return [];
    return groups.map(mapUserGroupToTreeItem);
  }, [groups]);

  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "groupId" && value.groupId && Array.isArray(value.groupId)) {
        form.setValue("selectedGroups", value.groupId.map(String));
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  return (
    <div className="">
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
                        readOnly={mode === "update"}
                        disabled={mode === "update"}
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

              {/* Password */}
              {mode === "create" ? (
                <div className="flex flex-col">
                  <AField className="gap-1">
                    <AInput
                      placeholder={tUser("fields.password")}
                      label={tUser("fields.password")}
                      value={form.getValues("password")}
                      variant="lg"
                      disabled
                      readOnly
                    />
                  </AField>
                </div>
              ) : (
                <div className="flex flex-col">
                  <AField className="gap-1">
                    <MInputPassword
                      readOnly
                      disabled
                      placeholder={tUser("fields.password")}
                      disabledEyes
                      value={form.getValues("password")}
                      id="password"
                      label={tUser("fields.password")}
                    />
                  </AField>
                </div>
              )}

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
                  const allIds = getAllIds(treeData);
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
                      className={`text-sm hover:underline font-medium hover:cursor-pointer ${
                        isAllSelected ? "text-red-500" : "text-primary"
                      }`}
                    >
                      {isAllSelected ? tUser("buttons.deselectAll") : tUser("buttons.bulkSetting")}
                    </button>
                  );
                }}
              />
            </div>

            <Controller
              control={form.control}
              name="selectedGroups"
              render={({ field }) => (
                <AScrollArea className="h-[200px] p-4">
                  <ACheckboxTree
                    items={treeData}
                    value={field.value || []}
                    onChange={field.onChange}
                    cascadeMode="parentToChild"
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
                <>
                  {!isSuperUser && (
                    <button
                      type="button"
                      onClick={() => {
                        if (isAllSelected) {
                          field.onChange([]);
                        } else {
                          field.onChange(allMenuIds);
                        }
                      }}
                      className={`text-sm ${
                        isAllSelected ? "text-red-500" : "text-primary"
                      } hover:underline font-medium hover:cursor-pointer`}
                    >
                      {isAllSelected ? tUser("buttons.deselectAll") : tUser("buttons.bulkSetting")}
                    </button>
                  )}
                </>
              );
            }}
          />
        </div>

        <Controller
          control={form.control}
          name="selectedMenus"
          render={({ field }) => (
            <AScrollArea className="h-[200px] p-4">
              <div className="flex flex-col gap-3">
                {menus?.map((menu) => {
                  const checked = field.value?.includes(menu.id);
                  return (
                    <ACheckbox
                      key={menu.id}
                      id={`menu-${menu.id}`}
                      label={menu.name}
                      checked={checked}
                      disabled={isSuperUser}
                      onCheckedChange={() => {
                        if (isSuperUser) return; // Prevent changes for super user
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
