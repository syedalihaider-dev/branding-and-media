import { termsAndConditions } from "@/content/legal";
import { ogSize, renderOg } from "@/lib/og";

export const alt = termsAndConditions.og.alt;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  const { kicker, line, accent, footnote } = termsAndConditions.og;
  return renderOg({ kicker, line, accent, footnote });
}
