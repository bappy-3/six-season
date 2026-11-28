import type { Metadata } from "next";
import type { ReactNode } from "react";
import { WorkspaceShell } from "@/components/workspace/shell";

export const metadata: Metadata = {
  title: { default: "Admin demo", template: "%s | Admin demo | Made in Six Season" },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <WorkspaceShell workspace="admin">{children}</WorkspaceShell>;
}
