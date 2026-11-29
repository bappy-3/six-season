/** Placeholder shown while a page that depends on browser state loads. */
export function PageSkeleton({ label = "Loading" }: { label?: string }) {
  return (
    <div className="container-page animate-pulse py-8" role="status">
      <span className="sr-only">{label}</span>
      <div className="h-8 w-64 rounded-sm bg-grey-100" />
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-3/4 rounded-md bg-grey-100" />
        ))}
      </div>
    </div>
  );
}
