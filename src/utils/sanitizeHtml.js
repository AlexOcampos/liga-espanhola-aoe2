import DOMPurify from "dompurify";

// Enlaza el hook una sola vez a nivel de módulo para prevenir reverse tabnabbing
// en enlaces externos sin bloquear atributos `target="_blank"` válidos.
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A" && node.getAttribute("target") === "_blank") {
    node.setAttribute("rel", "noopener noreferrer");
  }
});

/**
 * Sanitiza HTML enriquecido antes de renderizarlo con dangerouslySetInnerHTML.
 */
export const sanitizeHtml = (dirtyHtml) => {
  if (typeof dirtyHtml !== "string" || !dirtyHtml) {
    return "";
  }

  return DOMPurify.sanitize(dirtyHtml, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ["target"],
  });
};
