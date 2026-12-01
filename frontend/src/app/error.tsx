"use client";

import { useEffect } from "react";
import { SystemMessage } from "@/components/layout/system-message";
import { Button, ButtonLink } from "@/components/ui/button";
import { demoActions } from "@/lib/demo-store";

/** Shown if a page fails to render, most likely because stored demo data is damaged. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <SystemMessage
      title="This page could not be shown"
      description="Try again. If it keeps happening, reset the demo data saved in this browser."
    >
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
    </SystemMessage>
  );
}
