import {
  DEFAULT_BACKEND_URL,
  DEFAULT_FRONTEND_URL,
  resolveServerUrl,
} from "./serverConfig";

describe("resolveServerUrl", () => {
  test("returns trimmed URL without trailing slashes", () => {
    expect(resolveServerUrl("http://127.0.0.1:8000", DEFAULT_BACKEND_URL)).toBe(
      "http://127.0.0.1:8000"
    );
    expect(
      resolveServerUrl("  https://api.example.com/  ", DEFAULT_BACKEND_URL)
    ).toBe("https://api.example.com");
    expect(
      resolveServerUrl("https://api.example.com///", DEFAULT_BACKEND_URL)
    ).toBe("https://api.example.com");
  });

  test("falls back when env value is missing or blank", () => {
    expect(resolveServerUrl(undefined, DEFAULT_FRONTEND_URL)).toBe(
      DEFAULT_FRONTEND_URL
    );
    expect(resolveServerUrl(null, DEFAULT_FRONTEND_URL)).toBe(
      DEFAULT_FRONTEND_URL
    );
    expect(resolveServerUrl("", DEFAULT_BACKEND_URL)).toBe(DEFAULT_BACKEND_URL);
    expect(resolveServerUrl("   ", DEFAULT_BACKEND_URL)).toBe(
      DEFAULT_BACKEND_URL
    );
  });
});

describe("constants server URL resolution", () => {
  const prevFrontendUrl = process.env.REACT_APP_FRONTEND_URL;
  const prevBackendUrl = process.env.REACT_APP_BACKEND_URL;

  beforeEach(() => {
    jest.resetModules();
  });

  afterEach(() => {
    if (prevFrontendUrl === undefined) {
      delete process.env.REACT_APP_FRONTEND_URL;
    } else {
      process.env.REACT_APP_FRONTEND_URL = prevFrontendUrl;
    }

    if (prevBackendUrl === undefined) {
      delete process.env.REACT_APP_BACKEND_URL;
    } else {
      process.env.REACT_APP_BACKEND_URL = prevBackendUrl;
    }
  });

  test("uses documented production defaults when env vars are unset", () => {
    delete process.env.REACT_APP_FRONTEND_URL;
    delete process.env.REACT_APP_BACKEND_URL;

    const constants = require("./constants");

    expect(constants.frontend_server).toBe(DEFAULT_FRONTEND_URL);
    expect(constants.backend_server_v3).toBe(DEFAULT_BACKEND_URL);
    expect(constants.redirect_login_url).toBe(DEFAULT_FRONTEND_URL);
    expect(constants.register_ok_redirect_uri()).toBe(
      `${DEFAULT_FRONTEND_URL}/tournament/register-ok`
    );
    expect(constants.api_v3_login_register()).toBe(
      `${DEFAULT_BACKEND_URL}/api/v1/auth/login`
    );
  });

  test("uses normalized REACT_APP_* overrides in constants and URL builders", () => {
    process.env.REACT_APP_FRONTEND_URL = " http://localhost:3000/ ";
    process.env.REACT_APP_BACKEND_URL = " http://127.0.0.1:8000/// ";

    const constants = require("./constants");

    expect(constants.frontend_server).toBe("http://localhost:3000");
    expect(constants.backend_server_v3).toBe("http://127.0.0.1:8000");
    expect(constants.redirect_login_url).toBe("http://localhost:3000");
    expect(constants.register_ok_redirect_uri()).toBe(
      "http://localhost:3000/tournament/register-ok"
    );
    expect(constants.api_v3_login_register()).toBe(
      "http://127.0.0.1:8000/api/v1/auth/login"
    );
  });
});
