import type { Metadata } from "next";
import { RegistrationWizard } from "@/components/forms/registration-wizard";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export const metadata: Metadata = {
  title: "Register as a supplier",
  description: "A demonstration of supplier onboarding for Bangladeshi manufacturers and exporters.",
};

export default function SupplierRegisterPage() {
  return (
    <div className="container-page py-5 lg:py-6">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Register as a supplier" }]} />
      <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Register your company</h1>
      <p className="mt-1 mb-6 max-w-2xl text-grey-600">
        Six short steps to build the profile international buyers see. This demonstration submits nothing.
      </p>
      <RegistrationWizard />
    </div>
  );
}
