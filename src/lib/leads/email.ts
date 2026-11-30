import "server-only";
import { site } from "@/content/site";
import type { Visitor } from "./visitor";

/**
 * Internal lead-notification email: table-based HTML (renders in Gmail,
 * Outlook, Apple Mail, mobile) plus a plain-text twin. Built for scanning,
 * not for show. Every visitor-supplied value is HTML-escaped.
 */

export type LeadRow = { label: string; values: string[]; empty?: boolean };

export type Lead = {
  formName: string;
  contact: LeadRow[];
  details: LeadRow[];
  pageUrl: string;
  visitor: Visitor;
  submittedAt: Date;
  /** Why this looks automated, if it does. Delivered anyway, flagged. */
  spamSignals?: string[];
};

/** Business is in Dallas — times read in Central, with UTC alongside. */
const TZ = "America/Chicago";

export function formatSubmitted(d: Date) {
  const date = new Intl.DateTimeFormat("en-US", { timeZone: TZ, dateStyle: "full" }).format(d);
  const time = new Intl.DateTimeFormat("en-US", { timeZone: TZ, timeStyle: "long" }).format(d);
  const utc = d.toISOString().replace("T", " ").slice(0, 16) + " UTC";
  return { date, time: `${time} (${utc})` };
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const C = { ink: "#14110f", muted: "#6b645c", line: "#e6e0d8", bg: "#f4f1ec", card: "#ffffff", accent: "#c8442b" };

function valueHtml(row: LeadRow): string {
  if (row.empty) return `<span style="color:${C.muted};font-style:italic;">${esc(row.values[0] ?? "—")}</span>`;
  if (row.values.length > 1)
    return `<ul style="margin:0;padding:0 0 0 18px;">${row.values.map((v) => `<li style="margin:0 0 4px;">${esc(v)}</li>`).join("")}</ul>`;
  const v = row.values[0] ?? "";
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
    return `<a href="mailto:${esc(v)}" style="color:${C.accent};text-decoration:none;">${esc(v)}</a>`;
  if (/^https?:\/\//.test(v))
    return `<a href="${esc(v)}" style="color:${C.accent};text-decoration:none;word-break:break-all;">${esc(v)}</a>`;
  return esc(v).replace(/\r?\n/g, "<br>");
}

function section(title: string, rows: LeadRow[]): string {
  if (!rows.length) return "";
  const body = rows
    .map(
      (r) => `<tr>
  <td class="lbl" valign="top" style="padding:10px 12px 10px 0;border-top:1px solid ${C.line};width:34%;font:600 12px/1.5 ${FONT};color:${C.muted};text-transform:uppercase;letter-spacing:.06em;">${esc(r.label)}</td>
  <td class="val" valign="top" style="padding:10px 0;border-top:1px solid ${C.line};font:400 15px/1.55 ${FONT};color:${C.ink};word-break:break-word;">${valueHtml(r)}</td>
</tr>`,
    )
    .join("");
  return `<tr><td style="padding:24px 28px 4px;">
  <p style="margin:0 0 8px;font:700 11px/1 ${FONT};letter-spacing:.14em;text-transform:uppercase;color:${C.accent};">${esc(title)}</p>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${body}</table>
</td></tr>`;
}

function blocks(lead: Lead) {
  const { date, time } = formatSubmitted(lead.submittedAt);
  return [
    { title: "Contact information", rows: lead.contact },
    { title: "Form details", rows: lead.details },
    {
      title: "Lead source",
      rows: [
        { label: "Form", values: [lead.formName] },
        { label: "Page URL", values: [lead.pageUrl] },
        ...(lead.spamSignals?.length ? [{ label: "Spam check", values: lead.spamSignals }] : []),
      ],
    },
    {
      title: "Visitor information",
      rows: [
        { label: "Country", values: [lead.visitor.country] },
        { label: "State / region", values: [lead.visitor.region] },
        { label: "City", values: [lead.visitor.city] },
        { label: "IP address", values: [lead.visitor.ip] },
      ],
    },
    {
      title: "Submitted at",
      rows: [
        { label: "Date", values: [date] },
        { label: "Time", values: [time] },
      ],
    },
  ];
}

export function leadHtml(lead: Lead, subject: string): string {
  const sections = blocks(lead).map((b) => section(b.title, b.rows)).join("");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>${esc(subject)}</title>
<style>@media (max-width:520px){.lbl,.val{display:block!important;width:auto!important}.lbl{padding-bottom:0!important}.val{border-top:0!important;padding-top:2px!important}}</style>
</head>
<body style="margin:0;padding:0;background:${C.bg};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:${C.card};border:1px solid ${C.line};border-radius:6px;border-collapse:separate;">
  <tr><td style="background:${C.ink};padding:22px 28px;border-radius:6px 6px 0 0;">
    <p style="margin:0;font:700 11px/1 ${FONT};letter-spacing:.18em;text-transform:uppercase;color:#bfb7ad;">New lead — ${esc(site.shortName)}</p>
    <p style="margin:10px 0 0;font:600 22px/1.25 ${FONT};color:#ffffff;">${esc(lead.formName)}</p>
  </td></tr>
  ${sections}
  <tr><td style="padding:20px 28px 26px;">
    <p style="margin:0;padding-top:14px;border-top:1px solid ${C.line};font:400 12px/1.5 ${FONT};color:${C.muted};">
      Reply to this email to respond to the visitor directly. Visitor information is approximate (IP-based) and for internal use only.
    </p>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
}

export function leadText(lead: Lead): string {
  const out = [`NEW LEAD — ${site.shortName.toUpperCase()}`, "=".repeat(32), ""];
  for (const b of blocks(lead)) {
    if (!b.rows.length) continue;
    out.push(b.title.toUpperCase(), "-".repeat(b.title.length));
    for (const r of b.rows) {
      if (r.values.length > 1) out.push(`${r.label}:`, ...r.values.map((v) => `  • ${v}`));
      else out.push(`${r.label}: ${r.values[0] ?? ""}`);
    }
    out.push("");
  }
  return out.join("\n");
}
