const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";
const USER_KEY = "user";

// Protege lecturas y escrituras frente a entornos sin almacenamiento disponible (SSR, modo privado estricto).
const safeGetItem = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeSetItem = (key, value) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignorar errores de cuota o acceso restringido.
  }
};

const safeRemoveItem = (key) => {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignorar errores de acceso restringido.
  }
};

const syncOptionalValue = (key, value) => {
  if (value) {
    safeSetItem(key, value);
  } else {
    safeRemoveItem(key);
  }
};

export const getAccessToken = (contextToken) =>
  contextToken || safeGetItem(ACCESS_TOKEN_KEY) || "";

export const getRefreshToken = (contextToken) =>
  contextToken || safeGetItem(REFRESH_TOKEN_KEY) || "";

export const setAuthTokens = (accessToken, refreshToken) => {
  syncOptionalValue(ACCESS_TOKEN_KEY, accessToken);
  syncOptionalValue(REFRESH_TOKEN_KEY, refreshToken);
};

export const getStoredUser = () => {
  const raw = safeGetItem(USER_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const setStoredUser = (user) => {
  if (user == null) {
    safeRemoveItem(USER_KEY);
    return;
  }
  try {
    safeSetItem(USER_KEY, JSON.stringify(user));
  } catch {
    // Ignorar errores de serialización o cuota.
  }
};

export const clearSession = () => {
  safeRemoveItem(ACCESS_TOKEN_KEY);
  safeRemoveItem(REFRESH_TOKEN_KEY);
  safeRemoveItem(USER_KEY);
};
