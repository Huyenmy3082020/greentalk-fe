/**
 * Centralized query key definitions.
 *
 * Used to centrally define and manage `queryKey`
 * for `useQuery`, `useInfiniteQuery`, `useMutation` (invalidateQueries)
 * in React Query, helps:
 * - Avoid hard-coding queryKey scattered throughout the code
 * - Easy to reuse and refactor
 * - Ensure type-safety with `as const`
 *
 * Usage:
 *
 * useQuery({
 *   queryKey: QUERY_KEYS.AUTH.ME,
 *   queryFn: fetchMe,
 * })
 *
 * useQuery({
 *   queryKey: QUERY_KEYS.USERS.DETAIL({id}),
 *   queryFn: fetchMe,
 * })
 *
 * Example:
 *
 * USERS: {
 *    DETAIL: (id: string) => ['user', 'detail', id] as const,
 * }
 */
export const QUERY_KEYS = {
  AUTH: {
    MENU: ["auth", "menu"] as const,
  },
  ACCOUNT: {
    ME: ["auth", "me"] as const,
    UPDATE_PASSWORD: ["auth", "update-password"] as const,
    UPDATE_INFORMATION: ["auth", "update-information"] as const,
  },
  LIST: {
    POINTS: ["list", "points"] as const,
  },
  POINT_INFO: {
    GET_LIST: ["point-info", "lists"] as const,
  },
  POINT_CONTROL: {
    GET_LIST: ["point-control", "lists"] as const,
  },
  USER: {
    LIST: ["user", "list"] as const,
  },
  CYCLE_PATTERN: {
    GET_LIST: ["cycle-pattern", "lists"] as const,
  },
} as const;
