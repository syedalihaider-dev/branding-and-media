import "server-only";
import { isIP } from "node:net";

/**
 * Visitor metadata for internal lead emails — never shown to the visitor.
 *
 * IP: read from request headers only; a value posted by the browser is
 * never trusted. On Vercel the edge network overwrites these headers, so
 * clients can't forge them.
 *
 * Location: Vercel's edge geolocation headers (free, no extra request).
 * Elsewhere (or if Vercel can't resolve it), a server-side lookup against
 * ipwho.is. Every failure degrades to "Unknown" — a lead is never lost
 * because geolocation failed.
 */

export type Visitor = {
  ip: string;
  country: string;
  region: string;
  city: string;
};

const UNKNOWN = "Unknown";
const onVercel = !!process.env.VERCEL;

export function clientIp(h: Headers): string | undefined {
  const candidates = [
    h.get("x-vercel-forwarded-for"),
    h.get("x-real-ip"),
    h.get("x-forwarded-for"),
  ];
  for (const raw of candidates) {
    // x-forwarded-for is "client, proxy1, proxy2" — the client is first.
    const ip = raw?.split(",")[0]?.trim().replace(/^::ffff:/, "");
    if (ip && isIP(ip)) return ip;
  }
}

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
function countryName(code?: string | null): string | undefined {
  if (!code) return;
  try {
    return countryNames.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

function decode(v: string | null): string | undefined {
  if (!v) return;
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
}

function isPublicIp(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return !(
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    );
  }
  const v6 = ip.toLowerCase();
  return !(v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80"));
}

async function lookup(ip: string): Promise<Partial<Visitor>> {
  try {
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country,region,city`, {
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });
    if (!res.ok) return {};
    const data = (await res.json()) as { success?: boolean; country?: string; region?: string; city?: string };
    if (!data.success) return {};
    return { country: data.country, region: data.region, city: data.city };
  } catch (err) {
    console.warn("[leads] Geolocation lookup failed:", (err as Error).message);
    return {};
  }
}

export async function resolveVisitor(h: Headers): Promise<Visitor> {
  const ip = clientIp(h);

  let geo: Partial<Visitor> = {};
  if (onVercel) {
    geo = {
      country: countryName(h.get("x-vercel-ip-country")),
      region: decode(h.get("x-vercel-ip-country-region")),
      city: decode(h.get("x-vercel-ip-city")),
    };
  }
  if (!geo.country && ip && isPublicIp(ip)) geo = { ...(await lookup(ip)), ...stripEmpty(geo) };

  return {
    ip: ip ?? UNKNOWN,
    country: geo.country || UNKNOWN,
    region: geo.region || UNKNOWN,
    city: geo.city || UNKNOWN,
  };
}

function stripEmpty<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v)) as Partial<T>;
}
