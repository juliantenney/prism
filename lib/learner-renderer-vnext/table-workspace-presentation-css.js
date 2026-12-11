"use strict";

/**
 * Shared table_entry workspace presentation.
 * Used by Interactive composition CSS and Practice 109 so layout stays one architecture.
 *
 * - Default to the reading measure; headings / row labels wrap at word boundaries.
 * - Progressive expansion (data-table-workspace-layout="expanded") only when the
 *   layout runtime finds post-wrap response cells unusable or residual overflow.
 * - Expansion width is supplied via --table-workspace-breakout-width, capped by viewport.
 * - Horizontal scroll remains the overflow fallback.
 */

function getTableWorkspacePresentationCss() {
  return [
    ".util-learner-renderer-vnext .util-learner-table-workspace{margin-top:var(--learner-space-3,1rem);padding:var(--learner-space-3,1rem);border:1px solid #bfdbfe;border-radius:10px;background:#f8fbff}",
    ".util-learner-renderer-vnext .util-learner-table-breakout,.util-learner-renderer-vnext .util-material-table-block{width:100%;max-width:100%;min-width:0;margin-left:0;margin-right:0;box-sizing:border-box}",
    /* Default: stay within the reading measure. Expansion is progressive, not type-based. */
    ".util-learner-renderer-vnext .util-learner-table-workspace.util-learner-table-breakout{width:100%;max-width:var(--learner-reading-width,70ch);min-width:0;margin-left:0;margin-right:0;box-sizing:border-box;position:relative;left:auto;transform:none}",
    /* Runtime sets data-table-workspace-layout=expanded and --table-workspace-breakout-width only when needed. */
    ".util-learner-renderer-vnext .util-learner-table-workspace.util-learner-table-breakout[data-table-workspace-layout=\"expanded\"]{width:min(var(--table-workspace-breakout-width,var(--learner-navigation-width,1200px)),calc(100vw - 2 * var(--learner-page-gutter,1rem)));max-width:min(var(--table-workspace-breakout-width,var(--learner-navigation-width,1200px)),calc(100vw - 2 * var(--learner-page-gutter,1rem)));left:50%;transform:translateX(-50%)}",
    ".util-learner-renderer-vnext .util-learner-table-workspace__material{margin:0;border:0;padding:0;background:transparent}",
    ".util-learner-renderer-vnext .util-learner-table-workspace__material>.util-icon-heading,.util-learner-renderer-vnext .util-learner-table-workspace__guidance{max-width:var(--learner-reading-width,70ch)}",
    ".util-learner-renderer-vnext .util-learner-table-workspace__guidance{font-size:var(--learner-text-xs,.75rem);line-height:1.45;color:#64748b;margin:0 0 var(--learner-space-2,.75rem)}",
    ".util-learner-renderer-vnext .util-learner-table-workspace__table{margin:0;display:block;max-width:100%;min-width:0;overflow-x:auto;-webkit-overflow-scrolling:touch}",
    /* Fixed layout so progressive sizing measures wrapped heading widths, not unwrapped preferred widths. */
    ".util-learner-renderer-vnext .util-learner-table-workspace.util-learner-table-breakout .util-table-scroll table,.util-learner-renderer-vnext .util-learner-table-workspace__table table{width:100%;max-width:100%;table-layout:fixed;border-collapse:collapse}",
    ".util-learner-renderer-vnext .util-learner-table-workspace__table th,.util-learner-renderer-vnext .util-learner-table-workspace__table td{min-width:0;max-width:100%;white-space:normal;overflow-wrap:break-word;word-break:normal;vertical-align:top}",
    ".util-learner-renderer-vnext .util-learner-table-workspace__table thead th{white-space:normal;overflow-wrap:break-word;word-break:normal}",
    ".util-learner-renderer-vnext .util-learner-table-workspace__table th[scope=\"row\"],.util-learner-renderer-vnext .util-learner-table-workspace__table th:first-child,.util-learner-renderer-vnext .util-learner-table-workspace__table td:first-child{min-width:7ch;white-space:normal;overflow-wrap:break-word;word-break:normal}",
    ".util-learner-renderer-vnext .util-learner-table-workspace__table .util-learner-table-workspace__cell--fixed{padding:.5rem .65rem;background:#f1f5f9;color:#0f172a}",
    ".util-learner-renderer-vnext .util-learner-table-workspace__table .util-learner-table-workspace__cell--editable{padding:2px;background:#fff;min-width:0;height:1px;vertical-align:top}",
    ".util-learner-renderer-vnext .util-learner-table-workspace__cell--editable-inner{display:flex;flex-direction:column;align-items:stretch;box-sizing:border-box;min-height:100%;height:100%}",
    ".util-learner-renderer-vnext .util-learner-table-workspace__input{flex:1 1 auto;display:block;width:100%;min-width:0;min-height:4.5rem;box-sizing:border-box;margin:0;padding:.4rem .5rem;resize:vertical;overflow:auto;font:inherit;font-size:var(--learner-text-sm,.875rem);line-height:1.4;color:#111827;border:1px solid #cbd5e1;border-radius:4px;background:#fff;vertical-align:top}",
    ".util-learner-renderer-vnext .util-learner-table-workspace__input:focus{outline:2px solid #2563eb;outline-offset:0;border-color:#93c5fd}",
    "@media (max-width:720px){.util-learner-renderer-vnext .util-learner-table-workspace{padding:var(--learner-space-2,.75rem)}}",
    "@media print{.util-learner-renderer-vnext .util-learner-table-workspace{break-inside:avoid-page}.util-learner-renderer-vnext .util-learner-table-workspace.util-learner-table-breakout{width:100%;max-width:100%;left:auto;transform:none}.util-learner-renderer-vnext .util-learner-table-workspace.util-learner-table-breakout[data-table-workspace-layout=\"expanded\"]{width:100%;max-width:100%;left:auto;transform:none}.util-learner-renderer-vnext .util-learner-table-workspace__input{border-color:#94a3b8;background:transparent;box-shadow:none;-webkit-appearance:none;appearance:none;min-height:4.5rem;resize:none}.util-learner-renderer-vnext .util-learner-table-workspace__cell--editable{background:#fff}.util-learner-renderer-vnext .util-learner-table-workspace__cell--fixed{background:#f8fafc;-webkit-print-color-adjust:exact;print-color-adjust:exact}}"
  ].join("");
}

module.exports = {
  getTableWorkspacePresentationCss: getTableWorkspacePresentationCss
};
