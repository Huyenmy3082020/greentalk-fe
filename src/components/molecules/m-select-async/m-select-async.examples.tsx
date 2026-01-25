/**
 * MSelectAsync Usage Examples
 *
 * This file demonstrates various ways to use MSelectAsync with different API response structures.
 */

import { MSelectAsync } from "./m-select-async";
import { createSelectFn } from "./m-select-async.utils";

import type { ASelectOption } from "@/components/atoms/a-select";

// ============================================
// EXAMPLE OPTION TYPES
// ============================================

interface UserOption extends ASelectOption {
  value: string;
  label: string;
  email?: string;
}

interface ProductOption extends ASelectOption {
  value: string;
  label: string;
  price?: number;
}

// ============================================
// CASE 1: API returns array directly
// Response: [{ value: '1', label: 'User 1' }, ...]
// ============================================

export const Example1_DirectArray = () => (
  <MSelectAsync<UserOption>
    queryOptions={{
      queryKey: ["users", "list"],
      queryFn: async () => {
        const res = await fetch("/api/users");
        return res.json();
      },
      // No select needed - safeArrayAccess handles it
    }}
    onChange={(value, option) => {
      console.log("Selected:", value, option);
    }}
    placeholder="Select a user..."
  />
);

// ============================================
// CASE 2: API returns { data: [...] }
// Response: { data: [{ value: '1', label: 'User 1' }], total: 100 }
// ============================================

interface DataResponse {
  data: UserOption[];
  total: number;
}

export const Example2_DataWrapper = () => (
  <MSelectAsync<UserOption, DataResponse>
    queryOptions={{
      queryKey: ["users", "data-wrapper"],
      queryFn: async () => {
        const res = await fetch("/api/users");
        return res.json();
      },
      select: (response) => response.data,
      // Or use helper: select: createSelectFn.data<UserOption>(),
    }}
    onChange={(value, option) => {
      console.log("Selected:", value, option);
    }}
  />
);

// ============================================
// CASE 3: Spring Boot pagination { content: [...] }
// Response: { content: [...], totalElements: 100, totalPages: 10 }
// ============================================

interface PageResponse {
  content: ProductOption[];
  totalElements: number;
  totalPages: number;
  number: number;
}

export const Example3_SpringBootPagination = () => (
  <MSelectAsync<ProductOption, PageResponse>
    queryOptions={{
      queryKey: ["products", "paginated"],
      queryFn: async () => {
        const res = await fetch("/api/products?page=0&size=100");
        return res.json();
      },
      select: (response) => response.content,
      // Or use helper: select: createSelectFn.content<ProductOption>(),
    }}
    autoSelectFirstOption
    onChange={(value, option) => {
      console.log("Selected product:", value, option);
    }}
  />
);

// ============================================
// CASE 4: API returns { items: [...] }
// Response: { items: [...], count: 50 }
// ============================================

interface ItemsResponse {
  items: UserOption[];
  count: number;
}

export const Example4_ItemsWrapper = () => (
  <MSelectAsync<UserOption, ItemsResponse>
    queryOptions={{
      queryKey: ["users", "items-wrapper"],
      queryFn: async () => {
        const res = await fetch("/api/users");
        return res.json();
      },
      select: (response) => response.items,
      // Or use helper: select: createSelectFn.items<UserOption>(),
    }}
    onChange={(value, option) => {
      console.log("Selected:", value, option);
    }}
  />
);

// ============================================
// CASE 5: API returns { results: [...] }
// Response: { results: [...], count: 50 }
// ============================================

interface ResultsResponse {
  results: UserOption[];
  count: number;
}

export const Example5_ResultsWrapper = () => (
  <MSelectAsync<UserOption, ResultsResponse>
    queryOptions={{
      queryKey: ["users", "results-wrapper"],
      queryFn: async () => {
        const res = await fetch("/api/users");
        return res.json();
      },
      select: (response) => response.results,
      // Or use helper: select: createSelectFn.results<UserOption>(),
    }}
    onChange={(value, option) => {
      console.log("Selected:", value, option);
    }}
  />
);

// ============================================
// CASE 6: Transform API data to BaseOption
// API returns: { users: [{ id: 1, name: 'John', email: '...' }] }
// ============================================

interface ApiUser {
  id: number;
  name: string;
  email: string;
}

interface UsersResponse {
  users: ApiUser[];
}

export const Example6_TransformData = () => (
  <MSelectAsync<UserOption, UsersResponse>
    queryOptions={{
      queryKey: ["users", "transform"],
      queryFn: async () => {
        const res = await fetch("/api/users");
        return res.json();
      },
      select: (response) =>
        response.users.map((user) => ({
          value: user.id.toString(),
          label: user.name,
          email: user.email,
        })),
    }}
    onChange={(value, option) => {
      console.log("Selected user email:", option?.email);
    }}
  />
);

// ============================================
// CASE 7: With dependencies (refetch when params change)
// ============================================

interface CategoryProductsParams {
  categoryId: string;
}

export const Example7_WithDependencies = ({ categoryId }: CategoryProductsParams) => (
  <MSelectAsync<ProductOption>
    queryOptions={{
      queryKey: ["products", "by-category", categoryId],
      queryFn: async () => {
        const res = await fetch(`/api/categories/${categoryId}/products`);
        return res.json();
      },
      enabled: !!categoryId, // Only fetch when categoryId exists
    }}
    placeholder="Select a product..."
    onChange={(value, option) => {
      console.log("Selected product:", value, option);
    }}
  />
);

// ============================================
// CASE 8: Using createSelectFn helpers
// ============================================

export const Example8_UsingHelpers = () => (
  <>
    {/* For { data: [...] } */}
    <MSelectAsync<UserOption, { data: UserOption[] }>
      queryOptions={{
        queryKey: ["example", "data"],
        queryFn: async () => fetch("/api/data").then((r) => r.json()),
        select: createSelectFn.data<UserOption>(),
      }}
      onChange={() => {}}
    />

    {/* For { content: [...] } */}
    <MSelectAsync<UserOption, { content: UserOption[] }>
      queryOptions={{
        queryKey: ["example", "content"],
        queryFn: async () => fetch("/api/content").then((r) => r.json()),
        select: createSelectFn.content<UserOption>(),
      }}
      onChange={() => {}}
    />

    {/* For { items: [...] } */}
    <MSelectAsync<UserOption, { items: UserOption[] }>
      queryOptions={{
        queryKey: ["example", "items"],
        queryFn: async () => fetch("/api/items").then((r) => r.json()),
        select: createSelectFn.items<UserOption>(),
      }}
      onChange={() => {}}
    />

    {/* For { results: [...] } */}
    <MSelectAsync<UserOption, { results: UserOption[] }>
      queryOptions={{
        queryKey: ["example", "results"],
        queryFn: async () => fetch("/api/results").then((r) => r.json()),
        select: createSelectFn.results<UserOption>(),
      }}
      onChange={() => {}}
    />
  </>
);
