import type { Metadata } from "next";
import { RegistrationWizard } from "@/components/forms/registration-wizard";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Register as a supplier",
  description: "A demonstration of supplier onboarding for Bangladeshi manufacturers and exporters.",
};

export default function SupplierRegisterPage() {
  return (
    <div className="container-page py-6 pb-16 lg:py-8 lg:pb-20">
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Register as a supplier" }]}
        title="Register your company"
        description="Six short steps to build the profile international buyers see. This demonstration submits nothing."
      />
      <RegistrationWizard />
    </div>
  );
}
