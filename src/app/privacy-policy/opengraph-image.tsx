import { privacyPolicy } from "@/content/legal";
import { ogSize, renderOg } from "@/lib/og";

export const alt = privacyPolicy.og.alt;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  const { kicker, line, accent, footnote } = privacyPolicy.og;
  return renderOg({ kicker, line, accent, footnote });
}
