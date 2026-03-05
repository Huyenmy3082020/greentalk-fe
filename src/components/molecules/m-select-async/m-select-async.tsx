"use client";

import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useMemo } from "react";

import { safeArrayAccess } from "./m-select-async.utils";

import type { MSelectAsyncWithQueryProps } from "./m-select-async.types";
import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";

import { ASelect } from "@/components/atoms/a-select/a-select";

/**
 * MSelectAsync
 *
 * A molecule component that wraps Select with async option loading using TanStack Query.
 *
 * Features:
 * - Loads options from API using useQuery
 * - Auto-selects first option when no value is provided (optional)
 * - Handles various API response structures via select or safeArrayAccess
 * - Shows loading state while fetching

 */
function MSelectAsyncInner<T extends object = object, TQueryData = unknown>(
  props: MSelectAsyncWithQueryProps<T, TQueryData>,
  ref: React.ForwardedRef<HTMLButtonElement>,
) {
  const {
    autoSelectFirstOption = false,
    value,
    defaultValue,
    onChange,
    queryOptions,
    placeholder,
    disabled,
    ...restProps
  } = props;
  // Fetch data using TanStack Query
  const { data: fetchedData, isLoading } = useQuery({
    ...queryOptions,
  });

  // Process options - use custom select or safeArrayAccess fallback
  const options = useMemo<ASelectOption<T>[]>(() => {
    if (!fetchedData) return [];

    // If queryOptions has select, data is already transformed
    if (queryOptions.select) {
      return fetchedData as unknown as ASelectOption<T>[];
    }

    // Otherwise use safeArrayAccess for common patterns
    return safeArrayAccess<ASelectOption<T>>(fetchedData);
  }, [fetchedData, queryOptions]);

  // Auto-select first option when enabled and no value provided
  useEffect(() => {
    if (!autoSelectFirstOption || isLoading) return;

    const hasValue = value !== undefined && value !== null;
    const hasDefaultValue = defaultValue !== undefined && defaultValue !== null;
    if (!hasValue && !hasDefaultValue && options.length > 0) {
      const firstOption = options[0];
      onChange?.(firstOption.value, firstOption);
    }
  }, [props.id, autoSelectFirstOption, value, defaultValue, options, isLoading, onChange]);
  return (
    <ASelect<T>
      ref={ref as React.Ref<HTMLButtonElement>}
      options={options}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      disabled={disabled || isLoading}
      placeholder={placeholder}
      {...restProps}
    />
  );
}

export const MSelectAsync = React.forwardRef(MSelectAsyncInner) as <
  T extends object = object,
  TQueryData = unknown,
>(
  props: MSelectAsyncWithQueryProps<T, TQueryData> & { ref?: React.Ref<HTMLButtonElement> },
) => React.ReactElement;

(MSelectAsync as React.FC).displayName = "MSelectAsync";
