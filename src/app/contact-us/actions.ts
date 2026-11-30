"use server";

import { serviceGroups } from "@/content/navigation";
import { site } from "@/content/site";
import { readEnquiry, validateEnquiry, type EnquiryState } from "@/lib/enquiry";
import { deliverLead, isSpam } from "@/lib/leads/deliver";

/** The only service choices the form offers; anything else is discarded. */
const INTERESTS = new Set([...serviceGroups.flatMap((g) => g.services.map((s) => s.label)), "Not sure yet"]);

/**
 * Contact Us enquiry. Validates on the server (never trust the client),
 * then hands off to the shared lead pipeline (src/lib/leads), which emails
 * every field plus page, IP and location to the sales team over SMTP.
 */
export async function sendEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  // Bots get a convincing success and nothing is sent.
  if (isSpam("contact-us", form)) return { status: "success", firstName: "" };

  const values = readEnquiry(form);
  const errors = validateEnquiry(values);
  if (values.interests.some((i) => !INTERESTS.has(i))) errors.interests = "Please choose from the listed services.";
  if (Object.keys(errors).length) {
    return { status: "error", errors, message: "Please check the highlighted fields." };
  }

  const result = await deliverLead("contact-us", form);
  if (!result.ok) {
    return {
      status: "error",
      message:
        result.reason === "throttled"
          ? `We've received several messages from you just now. Please wait a few minutes, or call us on ${site.phone.display}.`
          : `Something went wrong while sending your message. Please try again, or call us on ${site.phone.display}.`,
    };
  }

  return { status: "success", firstName: values.name.trim().split(/\s+/)[0] };
}
