/**
 * Content sanitization utilities.
 *
 * React already prevents XSS by escaping all text rendered via JSX.
 * These helpers add an extra layer:
 *   – Strip any stray HTML tags so they can't slip through dangerouslySetInnerHTML
 *   – Neutralise javascript: / data: URI schemes in plain text
 *   – Truncate for display with an ellipsis
 */

/** Strip HTML tags and neutralise dangerous URI schemes from a plain-text string. */
export function sanitizeText(text: string): string {
  if (!text) return '';
  return text
    // Remove any HTML / XML tags (belt-and-braces; React already escapes these)
    .replace(/<[^>]*>/g, '')
    // Neutralise javascript: and data: URIs that could be pasted as visible text
    .replace(/javascript\s*:/gi, 'javascript​:')   // zero-width space inserted
    .replace(/data\s*:\s*text\/html/gi, 'data​:text/html');
}

/** Truncate text to maxLength and append ellipsis. Returns original if short enough. */
export function truncate(text: string, maxLength: number): string {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '…';
}

/**
 * Detect whether text contains a raw URL.
 * Used so the feed can warn users that links in body text are not clickable.
 */
export function containsUrl(text: string): boolean {
  return /https?:\/\/\S+/i.test(text);
}
