import React from "react";

import { ALoading } from "../a-loading";

import type { ADropdownGroup, ADropdownProps } from "./a-dropdown.types";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const ADropdown = React.forwardRef<HTMLButtonElement, ADropdownProps>(
  (
    {
      children,
      modal,
      open,
      defaultOpen,
      asChild = true,
      options,
      groups,
      contentProps = {
        align: "start",
        sideOffset: 4,
      },
      onOpenChange,
      ...props
    },
    ref,
  ) => {
    // Convert options to groups format if provided
    const finalGroups = options ? [{ items: options }] : groups;
    const renderGroups = (groups?: ADropdownGroup[]) => {
      if (!groups?.length) return null;

      return groups.map((group, groupIndex) => (
        <React.Fragment key={group?.key ?? groupIndex}>
          {groupIndex > 0 && <DropdownMenuSeparator />}
          <DropdownMenuGroup>
            {group.label && <DropdownMenuLabel>{group.label}</DropdownMenuLabel>}

            {group.items.map((item, itemIndex) => {
              if (item?.children) {
                return (
                  <DropdownMenuSub key={item.key ?? itemIndex}>
                    <DropdownMenuSubTrigger>{item.label}</DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuSubContent aria-disabled={item?.disabled || item?.loading}>
                        {item.children.map((child, childInex) => (
                          <DropdownMenuItem
                            key={child.key ?? childInex}
                            disabled={child?.disabled || child?.loading}
                            onSelect={child?.onSelect}
                          >
                            {child?.loading && <ALoading />}
                            {!child?.loading && child?.icon && child?.icon}
                            {child?.label}
                            {child?.shortcut && (
                              <DropdownMenuShortcut>{child.shortcut}</DropdownMenuShortcut>
                            )}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                  </DropdownMenuSub>
                );
              }
              return (
                <DropdownMenuItem
                  key={item.key ?? itemIndex}
                  disabled={item?.disabled || item?.loading}
                  onSelect={item?.onSelect}
                >
                  {item?.loading && <ALoading />}
                  {!item?.loading && item?.icon && item?.icon}
                  {item?.label}
                  {item?.shortcut && <DropdownMenuShortcut>{item.shortcut}</DropdownMenuShortcut>}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuGroup>
        </React.Fragment>
      ));
    };

    return (
      <DropdownMenu defaultOpen={defaultOpen} open={open} modal={modal} onOpenChange={onOpenChange}>
        <DropdownMenuTrigger asChild={asChild} ref={ref} {...props}>
          {children}
        </DropdownMenuTrigger>
        <DropdownMenuContent {...contentProps}>{renderGroups(finalGroups)}</DropdownMenuContent>
      </DropdownMenu>
    );
  },
);

ADropdown.displayName = "ADropdown";
