export const REPLAY_EXTENSION = ".aoe2record";
export const REPLAY_MAX_UPLOAD_MB = 25;
export const REPLAY_MAX_UPLOAD_BYTES = REPLAY_MAX_UPLOAD_MB * 1024 * 1024;

export const generateGameId = () => {
  const cryptoObj = typeof window !== "undefined" ? window.crypto : null;
  if (cryptoObj && typeof cryptoObj.randomUUID === "function") {
    return cryptoObj.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const rand = (Math.random() * 16) | 0;
    const val = char === "x" ? rand : (rand & 0x3) | 0x8;
    return val.toString(16);
  });
};

export const validateReplayFile = (file) => {
  if (!file) {
    return { valid: false, error: "Selecciona un archivo .aoe2record." };
  }
  if (
    typeof file.name !== "string" ||
    !file.name.toLowerCase().endsWith(REPLAY_EXTENSION)
  ) {
    return { valid: false, error: "Solo se permiten archivos .aoe2record." };
  }
  if (file.size === 0) {
    return { valid: false, error: "El archivo está vacío." };
  }
  if (file.size > REPLAY_MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: `El archivo supera el tamaño máximo de ${REPLAY_MAX_UPLOAD_MB} MB.`,
    };
  }
  return { valid: true, error: null };
};

export const mapReplayUploadError = (error) => {
  const status = error?.response?.status;
  if (status === 400) {
    return "Archivo inválido. Asegúrate de subir un .aoe2record no vacío.";
  }
  if (status === 401) {
    return "Tu sesión ha caducado. Vuelve a iniciar sesión.";
  }
  if (status === 403) {
    return "No tienes permisos para subir recs en este partido.";
  }
  if (status === 413) {
    return `El archivo supera el tamaño máximo de ${REPLAY_MAX_UPLOAD_MB} MB.`;
  }
  if (status === 502 || status === 503) {
    return "El almacenamiento de recs no está disponible ahora mismo.";
  }
  return "No se pudo subir la rec. Inténtalo de nuevo.";
};

export const uploadMatchReplayRequest = async ({
  httpClient,
  uploadUrl,
  file,
  token,
  getHeaders,
}) => {
  const formData = new FormData();
  formData.append("file", file);
  const headers = typeof getHeaders === "function" ? getHeaders(token) : {};
  const response = await httpClient.post(uploadUrl, formData, { headers });
  return response.data;
};
