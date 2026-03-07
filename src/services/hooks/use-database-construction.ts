import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { DatabaseConstructionHistory } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { databaseConstructionService } from "@/services/api";

/** Flag to toggle between mock data and real API calls */
const USE_MOCK = true;

/** Mock history data for development */
const MOCK_HISTORY: DatabaseConstructionHistory[] = [
  {
    id: "1",
    uploadedAt: "2026/03/01 10:30:00",
    processedAt: "2026/03/01 10:31:15",
    result: "成功",
  },
  {
    id: "2",
    uploadedAt: "2026/02/28 14:20:00",
    processedAt: "2026/02/28 14:22:45",
    result: "成功",
  },
  {
    id: "3",
    uploadedAt: "2026/02/25 09:00:00",
    processedAt: "2026/02/25 09:03:10",
    result: "失敗",
  },
];

/**
 * Description: Hook to fetch database construction file reflection history.
 * Uses mock data when USE_MOCK is true, otherwise calls real API.
 * @returns Query result with history data, loading state, and refetch
 */
export const useDatabaseConstructionHistoryQuery = () => {
  const query = useQuery<DatabaseConstructionHistory[]>({
    queryKey: QUERY_KEYS.DATABASE_CONSTRUCTION.GET_HISTORY,
    queryFn: () =>
      USE_MOCK ? Promise.resolve(MOCK_HISTORY) : databaseConstructionService.getHistory(),
  });

  return {
    data: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

/**
 * Description: Hook to create (download) a database construction file.
 * Logs to console in mock mode, calls real API otherwise.
 * @returns Mutation for creating/downloading a file
 */
export const useDatabaseConstructionCreateMutation = () => {
  return useMutation({
    mutationFn: () => {
      if (USE_MOCK) {
        console.warn("[Mock] Database construction file created (download)");
        return Promise.resolve(
          new Blob(["mock-file-content"], { type: "application/octet-stream" }),
        );
      }
      return databaseConstructionService.createFile();
    },
    onError: (error) => {
      handleError(error);
    },
  });
};

/**
 * Description: Hook to upload a database construction file.
 * Logs the file info to console in mock mode, calls real API otherwise.
 * Invalidates history query on success to refresh the table.
 * @returns Mutation for uploading a file
 */
export const useDatabaseConstructionUploadMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => {
      if (USE_MOCK) {
        console.warn("[Mock] Uploading file:", file.name, "Size:", file.size, "bytes");
        return Promise.resolve("Upload successful");
      }
      return databaseConstructionService.uploadFile(file);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.DATABASE_CONSTRUCTION.GET_HISTORY,
      });
    },
    onError: (error) => {
      handleError(error);
    },
  });
};

/**
 * Description: Hook to trigger database update (refresh) action.
 * Logs to console in mock mode, calls real API otherwise.
 * Invalidates history query on success to refresh the table.
 * @returns Mutation for updating the database
 */
export const useDatabaseConstructionUpdateMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => {
      if (USE_MOCK) {
        console.warn("[Mock] Database update triggered");
        return Promise.resolve("Update successful");
      }
      return databaseConstructionService.update();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.DATABASE_CONSTRUCTION.GET_HISTORY,
      });
    },
    onError: (error) => {
      handleError(error);
    },
  });
};
