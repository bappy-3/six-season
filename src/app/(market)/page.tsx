import { ButtonLink } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="container-page py-16">
      <h1 className="max-w-3xl text-3xl font-extrabold sm:text-4xl">
        Connecting Bangladeshi manufacturers to global markets
      </h1>
      <p className="mt-3 max-w-xl text-md text-grey-600">
        From Bangladesh to the world. The homepage is built in the next phase; the design system is ready to review.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <ButtonLink href="/design-system" size="lg">
          Open the design system
        </ButtonLink>
      </div>
    </div>
  );
}
