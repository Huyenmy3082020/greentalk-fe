import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import type { LoginRequest, User } from "@/types";

import { DEFAULT_ROUTE, ROUTES } from "@/lib/configs/routes";
import { getRouteById } from "@/lib/helpers/routes-helper";
import { notification } from "@/lib/notification";
import { authService } from "@/services/api";
import { useAuthStore } from "@/stores";

export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate()
  const { user, rememberMe, login, logout, setRoutes } = useAuthStore();

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: ({ data, message }, variables) => {
      const { rememberMe } = variables
      const user: User = {
        userId: data.userId,
        username: data.username,
      };
      // Get default route of user
      const route = getRouteById(data.menuItemId);
      const path = route?.path ?? DEFAULT_ROUTE;
      // Set info to localStorage

      login({ user, path, rememberMe });
      setRoutes(data.menuList)
      // Notification and redirect path
      notification.success(message);
      navigate(path)
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      logout();
      queryClient.clear();
    },
    onError: () => {
      logout();
      queryClient.clear();
    },
    onSettled: (data) => {
      // Success or failure goes to the login screen
      navigate(ROUTES.AUTH.LOGIN)
      notification.success(data?.message);

    }
  });

  // // Get current user
  // const { data: currentUser, isLoading: isLoadingUser } = useQuery({
  //   queryKey: QUERY_KEYS.AUTH.ME,
  //   queryFn: () => authService.getCurrentUser(),
  //   enabled: isAuthenticated && !user,
  //   retry: false,
  // });

  // // Update user in store if fetched
  // if (currentUser && !user) {
  //   useAuthStore.getState().setUser(currentUser);
  // }

  return {
    rememberMe,
    user: user,
    isLoading: loginMutation.isPending,
    login: loginMutation.mutateAsync,
    logout: () => logoutMutation.mutateAsync(),
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  };
};
