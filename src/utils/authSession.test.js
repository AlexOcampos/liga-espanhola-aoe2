import {
  clearAuthSession,
  persistAuthTokens,
  setupAuthInterceptor,
  subscribeAuthSession,
} from "./authSession";
import { api_v3_refresh_token, backend_server_v3 } from "./constants";

function createMockHttpClient(handler) {
  let onRejected = null;
  let nextId = 1;

  const client = jest.fn(async (config) => {
    try {
      return await handler(config);
    } catch (error) {
      if (onRejected) {
        return onRejected(error);
      }
      throw error;
    }
  });

  client.post = jest.fn(async (url, data, config = {}) => {
    return client({ ...config, method: "post", url, data });
  });

  client.interceptors = {
    response: {
      use: jest.fn((_fulfilled, rejected) => {
        onRejected = rejected;
        return nextId++;
      }),
      eject: jest.fn(() => {
        onRejected = null;
      }),
    },
  };

  return client;
}

function makeHttpError(status, config) {
  const err = new Error(`Request failed with status ${status}`);
  err.response = { status };
  err.config = config;
  return err;
}

describe("authSession", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("refreshes expired access token on 401 and retries original request", async () => {
    persistAuthTokens("expired-access", "valid-refresh");
    const events = [];
    const unsubscribe = subscribeAuthSession((e) => events.push(e));

    const client = createMockHttpClient(async (config) => {
      if (config.url === api_v3_refresh_token()) {
        expect(config.data).toEqual({ refresh_token: "valid-refresh" });
        return {
          status: 200,
          data: {
            access_token: "new-access",
            refresh_token: "new-refresh",
          },
        };
      }
      if (config.headers?.Authorization === "Bearer expired-access") {
        throw makeHttpError(401, config);
      }
      return { status: 200, data: { ok: true } };
    });

    const teardown = setupAuthInterceptor(client);
    try {
      const response = await client({
        method: "get",
        url: `${backend_server_v3}/api/v1/users/me`,
        headers: { Authorization: "Bearer expired-access" },
      });

      expect(response).toEqual({ status: 200, data: { ok: true } });
      expect(client.post).toHaveBeenCalledTimes(1);
      expect(localStorage.getItem("access_token")).toBe("new-access");
      expect(localStorage.getItem("refresh_token")).toBe("new-refresh");
      expect(events).toContainEqual({
        type: "tokens",
        accessToken: "new-access",
        refreshToken: "new-refresh",
      });
    } finally {
      teardown();
      unsubscribe();
    }
  });

  test("deduplicates concurrent 401 responses into a single refresh call", async () => {
    persistAuthTokens("expired-access", "valid-refresh");

    let resolveRefresh;
    const refreshPromise = new Promise((resolve) => {
      resolveRefresh = resolve;
    });

    const client = createMockHttpClient(async (config) => {
      if (config.url === api_v3_refresh_token()) {
        return refreshPromise;
      }
      if (config.headers?.Authorization === "Bearer expired-access") {
        throw makeHttpError(401, config);
      }
      return { status: 200, data: { url: config.url } };
    });

    const teardown = setupAuthInterceptor(client);
    try {
      const p1 = client({
        method: "get",
        url: `${backend_server_v3}/api/v1/users/me`,
        headers: { Authorization: "Bearer expired-access" },
      });
      const p2 = client({
        method: "get",
        url: `${backend_server_v3}/api/v1/player/`,
        headers: { Authorization: "Bearer expired-access" },
      });

      // Let both 401 handlers reach refreshAccessToken before resolving
      await new Promise((r) => setTimeout(r, 0));
      expect(client.post).toHaveBeenCalledTimes(1);

      resolveRefresh({
        status: 200,
        data: { access_token: "fresh-access", refresh_token: "fresh-refresh" },
      });

      const [res1, res2] = await Promise.all([p1, p2]);
      expect(res1.status).toBe(200);
      expect(res2.status).toBe(200);
      expect(client.post).toHaveBeenCalledTimes(1);
    } finally {
      teardown();
    }
  });

  test("does not refresh on 403, non-backend URLs, missing auth header, auth endpoints, or retries", async () => {
    persistAuthTokens("access-tok", "refresh-tok");

    const client = createMockHttpClient(async (config) => {
      const status = config._testStatus || 401;
      throw makeHttpError(status, config);
    });

    const teardown = setupAuthInterceptor(client);
    try {
      await expect(
        client({
          url: `${backend_server_v3}/api/v1/player/admin`,
          headers: { Authorization: "Bearer access-tok" },
          _testStatus: 403,
        })
      ).rejects.toThrow("status 403");

      await expect(
        client({
          url: "https://external.example/data",
          headers: { Authorization: "Bearer access-tok" },
        })
      ).rejects.toThrow("status 401");

      await expect(
        client({
          url: `${backend_server_v3}/api/v1/users/me`,
          headers: {},
        })
      ).rejects.toThrow("status 401");

      await expect(
        client({
          url: api_v3_refresh_token(),
          headers: { Authorization: "Bearer access-tok" },
        })
      ).rejects.toThrow("status 401");

      await expect(
        client({
          url: `${backend_server_v3}/api/v1/users/me`,
          headers: { Authorization: "Bearer access-tok" },
          _retry: true,
        })
      ).rejects.toThrow("status 401");

      expect(client.post).not.toHaveBeenCalled();
    } finally {
      teardown();
    }
  });

  test("clears session and notifies subscribers when refresh fails or refresh_token is missing", async () => {
    localStorage.setItem("access_token", "old-access");
    localStorage.setItem("user", JSON.stringify({ username: "player" }));

    const events = [];
    const unsubscribe = subscribeAuthSession((e) => events.push(e));

    const client = createMockHttpClient(async (config) => {
      throw makeHttpError(401, config);
    });

    const teardown = setupAuthInterceptor(client);
    try {
      await expect(
        client({
          url: `${backend_server_v3}/api/v1/users/me`,
          headers: { Authorization: "Bearer old-access" },
        })
      ).rejects.toThrow("Missing refresh token");

      expect(localStorage.getItem("access_token")).toBeNull();
      expect(localStorage.getItem("refresh_token")).toBeNull();
      expect(localStorage.getItem("user")).toBeNull();
      expect(events).toContainEqual({ type: "clear" });

      // Now with a failing /auth/refresh response
      persistAuthTokens("old-access", "bad-refresh");
      localStorage.setItem("user", JSON.stringify({ username: "player" }));

      await expect(
        client({
          url: `${backend_server_v3}/api/v1/users/me`,
          headers: { Authorization: "Bearer old-access" },
        })
      ).rejects.toThrow("status 401");

      expect(localStorage.getItem("access_token")).toBeNull();
      expect(localStorage.getItem("refresh_token")).toBeNull();
      expect(localStorage.getItem("user")).toBeNull();
    } finally {
      clearAuthSession();
      teardown();
      unsubscribe();
    }
  });
});
