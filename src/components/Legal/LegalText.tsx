import { Fragment } from "react";
import { site } from "@/content/site";
import type { Rich } from "@/content/legal";

/**
 * Renders legal copy, swapping contact tokens for live values from the
 * central company config — legal text never hard-codes contact details.
 */
export function LegalText({ text }: { text: Rich }) {
  return text.split(/(\{email\}|\{address\}|\{phone\})/).map((part, i) => {
    switch (part) {
      case "{email}":
        return (
          <a key={i} href={`mailto:${site.email.privacy}`}>
            {site.email.privacy}
          </a>
        );
      case "{address}":
        return <Fragment key={i}>{site.address.full}</Fragment>;
      case "{phone}":
        return (
          <a key={i} href={site.phone.href}>
            {site.phone.display}
          </a>
        );
      default:
        return <Fragment key={i}>{part}</Fragment>;
    }
  });
}
