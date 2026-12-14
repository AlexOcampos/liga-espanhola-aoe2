import { getAccessToken } from "./authStorage";

export { getAccessToken };

export const getAuthHeaders = (contextToken) => {
  const token = getAccessToken(contextToken);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getAuthConfig = (contextToken) => ({
  headers: getAuthHeaders(contextToken),
});
