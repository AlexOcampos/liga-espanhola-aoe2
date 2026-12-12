import { getAccessToken, getAuthHeaders, getAuthConfig } from "./authHeaders";

describe("authHeaders", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("prefers context token over localStorage", () => {
    localStorage.setItem("access_token", "stored-token");
    expect(getAccessToken("ctx-token")).toBe("ctx-token");
    expect(getAuthHeaders("ctx-token")).toEqual({
      Authorization: "Bearer ctx-token",
    });
  });

  test("falls back to localStorage when context token is empty", () => {
    localStorage.setItem("access_token", "stored-token");
    expect(getAccessToken("")).toBe("stored-token");
    expect(getAuthConfig("")).toEqual({
      headers: { Authorization: "Bearer stored-token" },
    });
  });

  test("returns empty headers when no token is available", () => {
    expect(getAccessToken("")).toBe("");
    expect(getAuthHeaders("")).toEqual({});
    expect(getAuthConfig("")).toEqual({ headers: {} });
  });
});
