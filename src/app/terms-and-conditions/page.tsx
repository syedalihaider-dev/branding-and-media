import { termsAndConditions } from "@/content/legal";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/Legal/LegalPage";

export const metadata = pageMetadata({
  title: termsAndConditions.meta.title,
  description: termsAndConditions.meta.description,
  socialTitle: termsAndConditions.meta.socialTitle,
  path: termsAndConditions.path,
});

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(termsAndConditions.meta.title, termsAndConditions.path)} />
      <LegalPage doc={termsAndConditions} variant="terms" />
    </>
  );
}
