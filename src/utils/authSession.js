import { api_v3_refresh_token, backend_server_v3 } from "./constants";

const listeners = new Set();
const installedInterceptors = new WeakMap();
let inFlightRefresh = null;

function notifyAuthSession(event) {
  listeners.forEach((listener) => {
    try {
      listener(event);
    } catch {
      // Ignore subscriber errors so session cleanup still completes
    }
  });
}

export function subscribeAuthSession(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function persistAuthTokens(accessToken, refreshToken) {
  localStorage.setItem("access_token", accessToken);
  localStorage.setItem("refresh_token", refreshToken);
  notifyAuthSession({
    type: "tokens",
    accessToken,
    refreshToken,
  });
}

export function clearAuthSession() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
  if (typeof window !== "undefined") {
    window.clarity?.("identify");
  }
  notifyAuthSession({ type: "clear" });
}

function getAuthHeader(headers) {
  if (!headers) return "";
  if (typeof headers.get === "function") {
    return headers.get("Authorization") || headers.get("authorization") || "";
  }
  return headers.Authorization || headers.authorization || "";
}

function setAuthHeader(config, token) {
  if (!config.headers) {
    config.headers = {};
  }
  if (typeof config.headers.set === "function") {
    config.headers.set("Authorization", `Bearer ${token}`);
  } else {
    config.headers.Authorization = `Bearer ${token}`;
  }
}

function shouldAttemptRefresh(error) {
  const config = error?.config;
  if (error?.response?.status !== 401 || !config) {
    return false;
  }
  if (config._retry || config._skipAuthRefresh) {
    return false;
  }

  const url = String(config.url || "");
  const baseURL = String(config.baseURL || "");
  const isBackendRequest =
    url.startsWith(backend_server_v3) || baseURL.startsWith(backend_server_v3);
  if (!isBackendRequest) {
    return false;
  }

  if (
    url.includes("/api/v1/auth/refresh") ||
    url.includes("/api/v1/auth/login") ||
    url.includes("/api/v1/users/register")
  ) {
    return false;
  }

  return Boolean(getAuthHeader(config.headers));
}

export function refreshAccessToken(httpClient) {
  if (inFlightRefresh) {
    return inFlightRefresh;
  }

  const refreshToken = localStorage.getItem("refresh_token");
  if (!refreshToken) {
    clearAuthSession();
    return Promise.reject(new Error("Missing refresh token"));
  }

  inFlightRefresh = (async () => {
    try {
      const response = await httpClient.post(
        api_v3_refresh_token(),
        { refresh_token: refreshToken },
        { _skipAuthRefresh: true }
      );
      const { access_token: accessToken, refresh_token: nextRefreshToken } =
        response?.data || {};
      if (!accessToken || !nextRefreshToken) {
        throw new Error("Invalid refresh token response");
      }
      persistAuthTokens(accessToken, nextRefreshToken);
      return accessToken;
    } catch (err) {
      clearAuthSession();
      throw err;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}

export function setupAuthInterceptor(httpClient) {
  if (!httpClient?.interceptors?.response) {
    return () => {};
  }
  const existing = installedInterceptors.get(httpClient);
  if (existing) {
    return existing.teardown;
  }

  const interceptorId = httpClient.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (!shouldAttemptRefresh(error)) {
        return Promise.reject(error);
      }

      const originalRequest = error.config;
      originalRequest._retry = true;

      try {
        const newAccessToken = await refreshAccessToken(httpClient);
        setAuthHeader(originalRequest, newAccessToken);
        return httpClient(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }
  );

  const teardown = () => {
    httpClient.interceptors.response.eject(interceptorId);
    installedInterceptors.delete(httpClient);
  };
  installedInterceptors.set(httpClient, { id: interceptorId, teardown });
  return teardown;
}
