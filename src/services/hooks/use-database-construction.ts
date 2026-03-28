import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { DatabaseConstructionHistory } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { databaseConstructionService } from "@/services/api";

const USE_MOCK = true;

/**
 * Description: Hook to fetch database construction file reflection history.
 * Uses mock data when USE_MOCK is true, otherwise calls real API.
 * @returns Query result with history data, loading state, and refetch
 */
export const useDatabaseConstructionHistoryQuery = () => {
  const query = useQuery<DatabaseConstructionHistory[]>({
    queryKey: QUERY_KEYS.DATABASE_CONSTRUCTION.GET_HISTORY,
    queryFn: () => databaseConstructionService.getHistory(),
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
