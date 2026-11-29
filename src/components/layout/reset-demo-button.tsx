"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { demoActions } from "@/lib/demo-store";

/** Restores the sample data after a presentation. */
export function ResetDemoButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const toast = useToast();

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        <RotateCcw className="size-3.5" aria-hidden="true" />
        Reset demo data
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Reset demo data?"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Keep my changes
            </Button>
            <Button
              onClick={() => {
                demoActions.reset();
                setOpen(false);
                toast({ title: "Demo data reset" });
              }}
            >
              Reset demo data
            </Button>
          </>
        }
      >
        <p className="text-grey-700">
          This clears saved products, inquiries, requests, listings and moderation changes made in this browser, and
          restores the original sample data.
        </p>
      </Dialog>
    </>
  );
}
