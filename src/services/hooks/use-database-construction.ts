import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";
import { databaseConstructionService } from "@/services/api";
import {
  URL_UPLOAD_FILE,
  type ApiResponse,
  type AppError,
  type DatabaseConstructionHistory,
  type DatabaseConstructionPageDataResponse,
} from "@/types";

/**
 * Description: Hook to fetch database construction file reflection history.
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

export const useUploadFileMutation = () => {
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      return await databaseConstructionService.uploadFile(file);
    },
    onSuccess: async (data: ApiResponse<void>) => {
      notification.success(data.message);
    },
    onError: (error) => {
      handleError(error);
    },
  });

  return {
    uploadFile: uploadMutation.mutateAsync,
    isUploading: uploadMutation.isPending,
    isUploadSuccess: uploadMutation.isSuccess,
    isUploadError: uploadMutation.isError,
  };
};

export const useReflectFileMutation = () => {
  const reflectMutation = useMutation({
    mutationFn: async () => {
      return await databaseConstructionService.reflect();
    },
    onSuccess: async (data: ApiResponse<void>) => {
      notification.success(data.message);
    },
    onError: (error) => {
      handleError(error);
    },
  });

  return {
    reflectFile: reflectMutation.mutateAsync,
    isReflecting: reflectMutation.isPending,
    isReflectSuccess: reflectMutation.isSuccess,
    isReflectError: reflectMutation.isError,
  };
};

export const useDeleteFileMutation = () => {
  const queryClient = useQueryClient();

  const invalidateFileHistory = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.DATABASE_CONSTRUCTION.GET_HISTORY,
    });
  };
  const invalidatePageData = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.DATABASE_CONSTRUCTION.GET_PAGE_DATA,
    });
  };

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await databaseConstructionService.delete();
    },
    onSuccess: async (data: ApiResponse<void>) => {
      await invalidateFileHistory();
      await invalidatePageData();
      notification.success(data.message);
    },
    onError: (error) => {
      handleError(error);
    },
  });

  return {
    deleteFile: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    isDeleteSuccess: deleteMutation.isSuccess,
    isDeleteError: deleteMutation.isError,
  };
};

export const useDatabaseConstructionPageDataQuery = () => {
  const query = useQuery<DatabaseConstructionPageDataResponse>({
    queryKey: QUERY_KEYS.DATABASE_CONSTRUCTION.GET_PAGE_DATA,
    queryFn: () => databaseConstructionService.pageData(),
  });

  return {
    data: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

type UseDownloadFileMutationProps = {
  downloadFileName?: string;
};

export const useDownloadFileMutation = ({ downloadFileName }: UseDownloadFileMutationProps) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadFile = async () => {
    try {
      if (!downloadFileName) {
        return;
      }

      setIsDownloading(true);

      const fileUrl = `${URL_UPLOAD_FILE}${encodeURIComponent(downloadFileName)}`;

      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = downloadFileName;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      handleError(error);
    } finally {
      setIsDownloading(false);
    }
  };

  return {
    downloadFile,
    isDownloading,
  };
};
export const useCreateFileMutation = () => {
  const createFile = useMutation({
    mutationFn: () => databaseConstructionService.createFile(),
    onSuccess: (data: ApiResponse<void>) => {
      notification.success(data.message);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });
  return {
    createFile: createFile.mutateAsync,
    isCreating: createFile.isPending,
    isCreateSuccess: createFile.isSuccess,
    isCreateError: createFile.isError,
    isLoading: createFile.isPending,
  };
};
