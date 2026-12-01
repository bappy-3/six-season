import type { Metadata } from "next";
import { SystemMessage } from "@/components/layout/system-message";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SystemMessage
      title="We could not find that page"
      description="The address may be mistyped, or the listing may have been removed. Browse the catalogue or return to the homepage."
    >
      <ButtonLink href="/products">Browse products</ButtonLink>
      <ButtonLink href="/" variant="outline">
        Go to homepage
      </ButtonLink>
    </SystemMessage>
  );
}
