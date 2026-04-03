/**
 * HTML Sanitization utilities to prevent XSS attacks in generated HTML
 */

/**
 * Escapes HTML special characters to prevent XSS attacks
 * @param text - The text to escape
 * @returns Escaped HTML-safe string
 */
export function escapeHtml(text: string | null | undefined): string {
  if (text === null || text === undefined) {
    return '';
  }
  
  const str = String(text);
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  
  return str.replace(/[&<>"']/g, (char) => map[char]);
}

/**
 * Escapes an array of strings for HTML output
 * @param lines - Array of strings or a single string to escape
 * @returns Escaped HTML-safe string with line breaks
 */
export function escapeHtmlLines(text: string | null | undefined): string {
  if (!text) return '';
  
  return text
    .split('\n')
    .map(line => escapeHtml(line.trim()))
    .filter(line => line)
    .join('\n');
}
