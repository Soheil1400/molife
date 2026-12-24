import { PageHeaderSkeleton, Skeleton } from "@/component/skeleton";

export default function Loading() {
  return (
    <main className="px-4 pb-6">
      <PageHeaderSkeleton />
      <div className="space-y-3">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-32 w-full rounded-2xl" />
        ))}
      </div>
    </main>
  );
}
