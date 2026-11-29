import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="container-page flex min-h-dvh flex-col items-start justify-center gap-4 py-16">
      <Logo />
      <h1 className="mt-6 text-2xl font-bold sm:text-3xl">We could not find that page</h1>
      <p className="max-w-lg text-grey-600">
        The address may be mistyped, or the listing may have been removed. Browse the catalogue or return to the
        homepage.
      </p>
      <div className="flex flex-wrap gap-2">
        <ButtonLink href="/products">Browse products</ButtonLink>
        <ButtonLink href="/" variant="outline">
          Go to homepage
        </ButtonLink>
      </div>
    </main>
  );
}
