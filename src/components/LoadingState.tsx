import { Skeleton } from "./Skeleton";

export function LoadingState({
  label = "Loading your workspace",
}: {
  label?: string;
}) {
  return (
    <div role="status" aria-label={label} className="space-y-4 py-6">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="space-y-4">
        <Skeleton className="h-6 w-2/5" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[0, 1, 2, 3].map((value) => (
            <Skeleton key={value} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-3/5" />
      </div>
    </div>
  );
}

export function PageLoading() {
  return (
    <div className="mx-auto min-h-dvh max-w-7xl px-4 py-12 sm:px-6">
      <LoadingState />
    </div>
  );
}
