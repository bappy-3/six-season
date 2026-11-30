/** Placeholder shown while a page that depends on browser state loads. */
export function PageSkeleton({ label = "Loading", flush = false }: { label?: string; flush?: boolean }) {
  return (
    <div className={flush ? "animate-pulse" : "container-page animate-pulse py-8"} role="status">
      <span className="sr-only">{label}</span>
      <div className="h-8 w-64 rounded-sm bg-grey-100" />
      <div className="mt-3 h-4 w-96 max-w-full rounded-sm bg-grey-100" />
      <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-square rounded-md bg-grey-100" />
        ))}
      </div>
    </div>
  );
}
