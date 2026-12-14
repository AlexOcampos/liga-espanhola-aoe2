import { sanitizeHtml } from "./sanitizeHtml";

describe("sanitizeHtml", () => {
  test("preserves safe formatting tags and HTTPS links", () => {
    const input =
      '<div><p>Premios <strong>LEA</strong></p><ul><li><a href="https://example.com">Bases</a></li></ul></div>';
    expect(sanitizeHtml(input)).toBe(input);
  });

  test("strips script tags and inline javascript", () => {
    const input = '<p>Hola</p><script>alert("xss")</script>';
    expect(sanitizeHtml(input)).toBe("<p>Hola</p>");
  });

  test("strips inline event handler attributes", () => {
    const input =
      '<img src="https://example.com/a.png" onerror="alert(1)" /><a href="https://example.com" onclick="alert(2)">Link</a>';
    const output = sanitizeHtml(input);
    expect(output).not.toContain("onerror");
    expect(output).not.toContain("onclick");
  });

  test("strips javascript: URLs from links", () => {
    const input = '<a href="javascript:alert(1)">Click</a>';
    const output = sanitizeHtml(input);
    expect(output).not.toContain("javascript:");
  });

  test("adds rel='noopener noreferrer' on target='_blank' links", () => {
    const input = '<a href="https://example.com" target="_blank">Abrir</a>';
    const output = sanitizeHtml(input);
    expect(output).toContain('target="_blank"');
    expect(output).toContain('rel="noopener noreferrer"');
  });

  test("returns empty string for null, undefined, empty, and non-string inputs", () => {
    expect(sanitizeHtml(null)).toBe("");
    expect(sanitizeHtml(undefined)).toBe("");
    expect(sanitizeHtml("")).toBe("");
    expect(sanitizeHtml(123)).toBe("");
    expect(sanitizeHtml({})).toBe("");
  });
});
