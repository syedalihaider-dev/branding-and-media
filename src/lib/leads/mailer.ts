import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { site } from "@/content/site";
import type { SmtpConfig } from "./config";

/**
 * The one SMTP transport for the site. Created lazily and reused across
 * invocations of a warm serverless instance; no pooling, so nothing is
 * held open between requests.
 */
let cached: { key: string; transport: Transporter } | undefined;

function transport(c: SmtpConfig): Transporter {
  const key = `${c.host}:${c.port}:${c.user}`;
  if (cached?.key !== key) {
    cached = {
      key,
      transport: nodemailer.createTransport({
        host: c.host,
        port: c.port,
        secure: c.secure,
        requireTLS: !c.secure && c.requireTLS,
        auth: { user: c.user, pass: c.password },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 20_000,
      }),
    };
  }
  return cached.transport;
}

export type Mail = {
  to: string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: { name: string; address: string };
};

export async function sendMail(c: SmtpConfig, mail: Mail) {
  // Sender is always the authenticated account — never the visitor.
  const from = c.from.includes("<") ? c.from : { name: site.shortName, address: c.from };
  return transport(c).sendMail({
    from,
    to: mail.to,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    replyTo: mail.replyTo,
  });
}
