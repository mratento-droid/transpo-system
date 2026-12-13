interface FetchOptions extends RequestInit {
  requiresAuth?: boolean;
}

export async function apiClient<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 400));

  if (endpoint === "/auth/register") {
    return { message: "Registered successfully" } as T;
  }

  if (endpoint === "/auth/login") {
    return {
      accessToken: "mock-jwt-token-for-testing",
      refreshToken: "mock-refresh-token",
    } as T;
  }

  return {} as T;
}
