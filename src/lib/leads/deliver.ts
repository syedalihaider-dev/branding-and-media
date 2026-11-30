import "server-only";
import { headers } from "next/headers";
import { site } from "@/content/site";
import { leadRecipients, smtpConfig } from "./config";
import { leadHtml, leadText, type Lead, type LeadRow } from "./email";
import { LEAD_META, leadForms, type LeadFieldDef, type LeadFormDef, type LeadFormId } from "./forms";
import { sendMail } from "./mailer";
import { clientIp, resolveVisitor } from "./visitor";

/**
 * The single lead pipeline every form uses:
 *
 *   form → server action (form-specific validation)
 *        → isSpam()      honeypot + too-fast submissions, silently dropped
 *        → deliverLead() throttle → collect ALL fields → page URL
 *                        → IP + location → build email → SMTP → recipients
 *
 * Errors are logged here in full; callers only learn ok / not ok, so no
 * technical detail ever reaches the visitor.
 */

export type DeliverResult = { ok: true } | { ok: false; reason: "throttled" | "failed" };

const MAX_VALUE = 5000;
const MIN_FILL_MS = 2500;

/* ---------- spam ---------- */

export function isSpam(formId: LeadFormId, form: FormData): boolean {
  const def: LeadFormDef = leadForms[formId];
  const trap = def.honeypot ? form.get(def.honeypot) : null;
  if (typeof trap === "string" && trap.trim() !== "") return true;

  // Filled faster than a person could? (Absent without JS — then allowed.)
  const started = Number(form.get(LEAD_META.startedAt));
  if (Number.isFinite(started) && started > 0 && Date.now() - started < MIN_FILL_MS) return true;
  return false;
}

/*
 * Best-effort throttle: 5 leads per IP per 10 minutes. Memory is per
 * serverless instance, so this blunts bursts rather than guaranteeing a
 * global limit — correctness never depends on it.
 */
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function throttled(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW_MS) hits.delete(k);
  return false;
}

/* ---------- field collection ---------- */

const clean = (v: FormDataEntryValue): string => (typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, MAX_VALUE) : "");

const humanize = (key: string) =>
  key
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^\w/, (c) => c.toUpperCase());

function isSystemKey(key: string, def: LeadFormDef) {
  return key.startsWith("$") || key.startsWith("_") || key === def.honeypot;
}

function collect(def: LeadFormDef, form: FormData) {
  const contact: LeadRow[] = [];
  const details: LeadRow[] = [];

  const row = (label: string, values: string[], fdef?: LeadFieldDef): LeadRow =>
    values.length ? { label, values } : { label, values: [fdef?.empty ?? "Not provided"], empty: true };

  // Every field the form declares — present or left empty.
  for (const [key, fdef] of Object.entries(def.fields)) {
    const values = form.getAll(key).map(clean).filter(Boolean).slice(0, 50);
    (fdef.section === "contact" ? contact : details).push(row(fdef.label, values, fdef));
  }

  // Anything else the form posted — so a field added later is never lost.
  const extra = new Set<string>();
  for (const key of form.keys()) {
    if (key in def.fields || isSystemKey(key, def) || extra.size >= 30) continue;
    extra.add(key);
  }
  for (const key of extra) {
    const values = form.getAll(key).map(clean).filter(Boolean).slice(0, 50);
    if (values.length) details.push(row(humanize(key).slice(0, 80), values));
  }

  return { contact, details };
}

/** The page the visitor was on — only trusted if it's on this site's host. */
function pageUrl(form: FormData, h: Headers): string {
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const allowed = new Set([host, new URL(site.url).host, `www.${new URL(site.url).host}`].filter(Boolean));
  for (const candidate of [form.get(LEAD_META.page), h.get("referer")]) {
    if (typeof candidate !== "string" || !candidate) continue;
    try {
      const u = new URL(candidate.slice(0, 2000));
      if ((u.protocol === "https:" || u.protocol === "http:") && allowed.has(u.host)) {
        u.hash = "";
        return u.toString();
      }
    } catch {}
  }
  return "Unknown";
}

function subjectFor(def: LeadFormDef, form: FormData): string {
  let detail = "";
  if (def.subjectField) {
    const picked = form.getAll(def.subjectField).map(clean).filter(Boolean);
    if (picked.length) detail = ` (${picked[0].slice(0, 60)}${picked.length > 1 ? ` +${picked.length - 1}` : ""})`;
  }
  return `New Lead — ${def.name}${detail} — ${site.shortName}`.replace(/[\r\n]+/g, " ");
}

function replyTo(def: LeadFormDef, form: FormData) {
  const address = def.replyTo ? clean(form.get(def.replyTo) ?? "") : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(address) || address.length > 254) return;
  const name = def.replyName ? clean(form.get(def.replyName) ?? "").replace(/[\r\n"<>]/g, "").slice(0, 120) : "";
  return { name, address };
}

/* ---------- delivery ---------- */

export async function deliverLead(formId: LeadFormId, form: FormData): Promise<DeliverResult> {
  const def: LeadFormDef = leadForms[formId];
  const h = await headers();

  const ip = clientIp(h);
  if (ip && throttled(`${formId}:${ip}`)) {
    console.warn(`[leads] Throttled ${formId} submission from ${ip}`);
    return { ok: false, reason: "throttled" };
  }

  const lead: Lead = {
    formName: def.name,
    ...collect(def, form),
    pageUrl: pageUrl(form, h),
    visitor: await resolveVisitor(h),
    submittedAt: new Date(),
  };
  const subject = subjectFor(def, form);
  const mail = {
    to: leadRecipients(),
    subject,
    html: leadHtml(lead, subject),
    text: leadText(lead),
    replyTo: replyTo(def, form),
  };

  const { config, missing } = smtpConfig();
  if (!config) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[leads] SMTP not configured (missing ${missing.join(", ")}). Lead not sent:\n\n${subject}\n\n${mail.text}`);
      return { ok: true };
    }
    console.error(`[leads] SMTP not configured (missing ${missing.join(", ")}). ${formId} lead NOT delivered:\n${mail.text}`);
    return { ok: false, reason: "failed" };
  }

  try {
    const info = await sendMail(config, mail);
    if (info.rejected?.length) console.warn("[leads] Some recipients were rejected:", info.rejected);
    console.info(`[leads] ${formId} lead sent (${info.messageId}) to ${info.accepted?.length ?? 0} recipient(s).`);
    return { ok: true };
  } catch (err) {
    const e = err as Error & { code?: string; responseCode?: number; command?: string; response?: string };
    // Logged with the lead body so the enquiry can be recovered from logs.
    console.error("[leads] SMTP delivery failed:", {
      form: formId,
      code: e.code,
      responseCode: e.responseCode,
      command: e.command,
      response: e.response,
      message: e.message,
    });
    console.error(`[leads] Undelivered lead:\n${mail.text}`);
    return { ok: false, reason: "failed" };
  }
}
