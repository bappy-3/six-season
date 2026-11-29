import type { Metadata } from "next";
import type { ReactNode } from "react";
import { WorkspaceShell } from "@/components/workspace/shell";

export const metadata: Metadata = {
  title: { default: "Supplier center", template: "%s | Supplier center | Made in Six Season" },
};

export default function SupplierLayout({ children }: { children: ReactNode }) {
  return <WorkspaceShell workspace="supplier">{children}</WorkspaceShell>;
}
