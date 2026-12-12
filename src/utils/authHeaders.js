export const getAccessToken = (contextToken) =>
  contextToken || localStorage.getItem("access_token") || "";

export const getAuthHeaders = (contextToken) => {
  const token = getAccessToken(contextToken);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getAuthConfig = (contextToken) => ({
  headers: getAuthHeaders(contextToken),
});
