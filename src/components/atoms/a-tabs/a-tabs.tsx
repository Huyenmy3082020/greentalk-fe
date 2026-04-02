"use client";

import React from "react";

import { DotIcon } from "../a-icon";
import { Subtitle2 } from "../a-typography";

import type { ATabsProps } from "./a-tabs.types";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

/**
 * ATabs
 *
 * Tab component built on top of the base `Tabs` that:
 * - Accepts a list of tab configs (label, value, content)
 * - Automatically uses the first tab as the default when not provided
 * - Adds visual indicator and styles for active vs inactive states
 * - Optional actionSlot for rendering buttons/actions next to tabs
 */
export const ATabs = React.forwardRef<HTMLDivElement, ATabsProps>(
  ({ tabs, defaultValue, value, onChange, className, actionSlot, classNames, ...props }, ref) => {
    const firstTab = tabs[0];
    return (
      <Tabs
        {...props}
        data-slot="a-tabs"
        ref={ref}
        defaultValue={defaultValue ?? firstTab?.value}
        value={value}
        onValueChange={onChange}
        className={cn("w-[400px]", className)}
      >
        <div
          className={cn(
            actionSlot && "flex items-center justify-between gap-4 sm:overflow-auto",
            classNames?.wrapper,
          )}
        >
          <TabsList
            className={cn(
              "h-10 bg-transparent p-0 border-0 sm:overflow-x-auto",
              classNames?.tabsList,
            )}
          >
            {tabs.map(
              (tab, index) =>
                !tab.hidden && (
                  <TabsTrigger
                    data-label={tab.label}
                    key={`trigger-${index}`}
                    value={tab?.value}
                    disabled={tab.disabled}
                    className={cn(
                      "sm:w-fit sm:flex-none", // flex-none overrides base flex-1, allowing content-based sizing
                      "cursor-pointer",
                      "inline-flex items-center justify-center gap-2",
                      "group rounded-none border-x-0 border-b-2 border-b-slate-200 min-w-[120px]",
                      "data-[state=inactive]:text-muted-foreground data-[state=inactive]:font-medium",
                      "data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-primary data-[state=active]:text-primary data-[state=active]:font-medium",
                      "hover:border-b-primary",

                      {
                        "data-[state=active]:border-b-red-500 data-[state=active]:text-red-500 hover:border-b-red-500":
                          !!tab.isError,
                      },
                    )}
                  >
                    <DotIcon
                      className={cn("size-1.5 shrink-0 group-data-[state=inactive]:invisible", {
                        "group-data-[state=active]:text-red-500 [&_circle]:fill-red-500":
                          !!tab.isError,
                      })}
                    />
                    {typeof tab.label === "string" ? (
                      <Subtitle2
                        className={cn(
                          "text-slate-400 group-data-[state=active]:text-primary",
                          "group-hover:text-primary",
                          {
                            "text-red-500 group-data-[state=active]:text-red-500 group-hover:text-red-500":
                              !!tab?.isError,
                          },
                        )}
                      >
                        {tab.label}
                      </Subtitle2>
                    ) : (
                      tab.label
                    )}
                  </TabsTrigger>
                ),
            )}
          </TabsList>
          {actionSlot && <div className="shrink-0">{actionSlot}</div>}
        </div>
        {tabs.map(
          (tab, index) =>
            !tab.hidden && (
              <TabsContent key={`content-${index}`} value={tab?.value}>
                {tab.content}
              </TabsContent>
            ),
        )}
      </Tabs>
    );
  },
);

ATabs.displayName = "ATabs";
