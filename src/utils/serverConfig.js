export const DEFAULT_FRONTEND_URL = "https://ligaespanolaaoe2.netlify.app";
export const DEFAULT_BACKEND_URL =
  "https://lea-be-3-b751e0637183.herokuapp.com";

// Normaliza espacios y barras finales para evitar //api/v1 o desajustes en redirect_uri de Discord OAuth.
export const resolveServerUrl = (envValue, fallbackUrl) => {
  const normalized =
    typeof envValue === "string" ? envValue.trim().replace(/\/+$/, "") : "";
  return normalized || fallbackUrl;
};

export const frontend_server = resolveServerUrl(
  process.env.REACT_APP_FRONTEND_URL,
  DEFAULT_FRONTEND_URL
);

export const backend_server_v3 = resolveServerUrl(
  process.env.REACT_APP_BACKEND_URL,
  DEFAULT_BACKEND_URL
);
