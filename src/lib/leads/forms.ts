/**
 * Registry of every lead-capturing form on the site.
 *
 * To connect a new form: add an entry here, then call `deliverLead()` from
 * its server action with the form's id. Labels here are what the sales team
 * sees in the email. Any submitted field NOT listed still reaches the email
 * (under a humanized name), so nothing a visitor types is ever dropped.
 */

export type LeadSection = "contact" | "details";

export type LeadFieldDef = {
  label: string;
  section: LeadSection;
  /** Shown when the visitor left the field empty / unticked. */
  empty?: string;
};

export type LeadFormDef = {
  /** Appears in the subject and the "Form" line, e.g. "Contact Us". */
  name: string;
  fields: Record<string, LeadFieldDef>;
  /** Field holding the visitor's email → used as Reply-To. */
  replyTo?: string;
  /** Field holding the visitor's name → Reply-To display name. */
  replyName?: string;
  /** Field whose values (services chosen) are appended to the subject. */
  subjectField?: string;
  /** Honeypot input name — never included in the email. */
  honeypot?: string;
};

export const leadForms = {
  "contact-us": {
    name: "Contact Us",
    fields: {
      name: { label: "Name", section: "contact" },
      email: { label: "Email", section: "contact" },
      phone: { label: "Phone", section: "contact", empty: "Not provided" },
      company: { label: "Company / organization", section: "contact", empty: "Not provided" },
      interests: { label: "Services of interest", section: "details", empty: "None selected" },
      message: { label: "Project details", section: "details" },
    },
    replyTo: "email",
    replyName: "name",
    subjectField: "interests",
    honeypot: "website",
  },
} as const satisfies Record<string, LeadFormDef>;

export type LeadFormId = keyof typeof leadForms;

/**
 * Hidden fields every lead form posts alongside the visitor's input.
 * They carry context, not answers, so they never appear as form data.
 */
export const LEAD_META = {
  /** Full URL of the page the form was submitted from (set client-side). */
  page: "_page",
  /**
   * Milliseconds the form was open before submit, measured entirely on the
   * visitor's own clock (so device clock skew can't distort it).
   */
  elapsed: "_e",
} as const;
