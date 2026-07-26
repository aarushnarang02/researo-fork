/**
 * CONTENT LIMITS — edit this file to adjust character limits across the whole app.
 *
 * DISPLAY limits control when text gets truncated with "Read more" in the feed.
 * INPUT limits are enforced on <textarea> / <input> fields (maxLength attribute).
 * STORE limits are validated on the backend before saving.
 */

export const CONTENT_LIMITS = {
  // ── Posts ───────────────────────────────────────────────────────────────────
  POST_CONTENT_DISPLAY: 700,   // chars shown before "Read more" in feed
  POST_CONTENT_INPUT:  2000,   // max chars user can type in post textarea
  POST_CONTENT_STORE:  2000,   // backend max (keep in sync with INPUT)

  // ── Discussions ─────────────────────────────────────────────────────────────
  DISCUSSION_TITLE_DISPLAY:  120,   // chars shown in card title before truncation
  DISCUSSION_TITLE_INPUT:    150,   // max chars user can type in title field
  DISCUSSION_TITLE_STORE:    150,
  DISCUSSION_CONTENT_DISPLAY: 700,
  DISCUSSION_CONTENT_INPUT:  3000,
  DISCUSSION_CONTENT_STORE:  3000,

  // ── Projects ────────────────────────────────────────────────────────────────
  PROJECT_TITLE_DISPLAY:   120,
  PROJECT_TITLE_INPUT:     150,
  PROJECT_TITLE_STORE:     150,
  PROJECT_DESC_DISPLAY:    400,   // shown in feed card
  PROJECT_DESC_INPUT:      2000,
  PROJECT_DESC_STORE:      2000,

  // ── Comments ────────────────────────────────────────────────────────────────
  COMMENT_INPUT:  800,
  COMMENT_STORE:  800,

  // ── Profiles ────────────────────────────────────────────────────────────────
  BIO_INPUT:    500,
  BIO_STORE:    500,
};
