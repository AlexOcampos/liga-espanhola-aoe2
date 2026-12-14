import {
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
  getStoredUser,
  setStoredUser,
  clearSession,
} from "./authStorage";

describe("authStorage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("prefers context tokens over localStorage and falls back when empty", () => {
    setAuthTokens("stored-access", "stored-refresh");
    expect(getAccessToken("ctx-access")).toBe("ctx-access");
    expect(getAccessToken("")).toBe("stored-access");
    expect(getRefreshToken("ctx-refresh")).toBe("ctx-refresh");
    expect(getRefreshToken("")).toBe("stored-refresh");
  });

  test("removes tokens when setAuthTokens receives empty values", () => {
    setAuthTokens("access-1", "refresh-1");
    setAuthTokens("", null);
    expect(localStorage.getItem("access_token")).toBeNull();
    expect(localStorage.getItem("refresh_token")).toBeNull();
  });

  test("stores and reads user JSON safely", () => {
    expect(getStoredUser()).toBeNull();

    const user = { playerId: 42, username: "Rudy" };
    setStoredUser(user);
    expect(getStoredUser()).toEqual(user);

    setStoredUser(null);
    expect(getStoredUser()).toBeNull();
  });

  test("returns null when stored user JSON is corrupted", () => {
    localStorage.setItem("user", "{broken-json");
    expect(getStoredUser()).toBeNull();
  });

  test("clearSession removes session keys while preserving non-session cache", () => {
    setAuthTokens("access-1", "refresh-1");
    setStoredUser({ playerId: 1 });
    localStorage.setItem("aoe2info_123", JSON.stringify({ avgElo: 1500 }));

    clearSession();

    expect(localStorage.getItem("access_token")).toBeNull();
    expect(localStorage.getItem("refresh_token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
    expect(localStorage.getItem("aoe2info_123")).toBe(
      JSON.stringify({ avgElo: 1500 })
    );
  });
});
