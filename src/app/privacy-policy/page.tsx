import { privacyPolicy } from "@/content/legal";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/Legal/LegalPage";

export const metadata = pageMetadata({
  title: privacyPolicy.meta.title,
  description: privacyPolicy.meta.description,
  socialTitle: privacyPolicy.meta.socialTitle,
  path: privacyPolicy.path,
});

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(privacyPolicy.meta.title, privacyPolicy.path)} />
      <LegalPage doc={privacyPolicy} variant="privacy" />
    </>
  );
}
