import type { Metadata } from "next";
import type { ReactNode } from "react";
import { WorkspaceShell } from "@/components/workspace/shell";

export const metadata: Metadata = {
  title: { default: "Buyer center", template: "%s | Buyer center | Made in Six Season" },
};

export default function BuyerLayout({ children }: { children: ReactNode }) {
  return <WorkspaceShell workspace="buyer">{children}</WorkspaceShell>;
}
