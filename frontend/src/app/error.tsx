"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { demoActions } from "@/lib/demo-store";

/** Shown if a page fails to render, most likely because stored demo data is damaged. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="container-page flex min-h-dvh flex-col items-start justify-center gap-4 py-16">
      <h1 className="text-2xl font-bold sm:text-3xl">This page could not be shown</h1>
      <p className="max-w-lg text-grey-600">
        Try again. If it keeps happening, reset the demo data saved in this browser.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={reset}>Try again</Button>
        <Button
          variant="outline"
          onClick={() => {
            demoActions.reset();
            window.location.reload();
          }}
        >
          Reset demo data
        </Button>
        <ButtonLink href="/" variant="ghost">
          Go to homepage
        </ButtonLink>
      </div>
    </main>
  );
}
