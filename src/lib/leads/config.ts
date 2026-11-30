import "server-only";

/**
 * Server-only mail configuration. Values come from the environment:
 *  - local:      .env.local (git-ignored)
 *  - production: Vercel → Project → Settings → Environment Variables
 * Nothing here may ever be prefixed NEXT_PUBLIC_.
 */

/** Default lead recipients. LEAD_RECIPIENTS (comma-separated) overrides. */
const DEFAULT_RECIPIENTS = [
  "noman@canvasdigital.net",
  "m.sufiyan@canvasdigital.org",
  "raheem.ashfaq@canvasdigital.org",
  "ali.haider@canvasdigital.org",
];

export type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  /** STARTTLS mandatory unless SMTP_SECURE=false (local test catchers only). */
  requireTLS: boolean;
  user: string;
  password: string;
  from: string;
};

/** Returns null (and names what's missing) when SMTP isn't configured. */
export function smtpConfig(): { config: SmtpConfig; missing?: never } | { config?: never; missing: string[] } {
  const env = process.env;
  const missing = (["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASSWORD"] as const).filter((k) => !env[k]?.trim());
  if (missing.length) return { missing };

  const port = Number(env.SMTP_PORT);
  return {
    config: {
      host: env.SMTP_HOST!.trim(),
      port,
      // 465 = implicit TLS (Titan's default). 587 = STARTTLS, upgraded automatically.
      secure: env.SMTP_SECURE ? env.SMTP_SECURE === "true" : port === 465,
      requireTLS: env.SMTP_SECURE !== "false",
      user: env.SMTP_USER!.trim(),
      password: env.SMTP_PASSWORD!,
      from: env.SMTP_FROM?.trim() || env.SMTP_USER!.trim(),
    },
  };
}

export function leadRecipients(): string[] {
  const fromEnv = (process.env.LEAD_RECIPIENTS ?? "")
    .split(/[,;\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return fromEnv.length ? fromEnv : DEFAULT_RECIPIENTS;
}
