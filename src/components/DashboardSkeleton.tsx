import { Skeleton } from '@/components/ui/skeleton';

const DashboardSkeleton = () => {
  return (
    <div className="space-y-4 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-5 lg:grid-flow-dense lg:items-start">
      <div className="bg-white dark:bg-card rounded-[20px] border border-[#E2E8F0] dark:border-border p-4 lg:p-5 shadow-md lg:col-span-8 lg:h-full">
        <Skeleton className="w-32 h-4 rounded mb-3" />
        <div className="grid grid-cols-3 divide-x divide-[#E2E8F0] dark:divide-border text-center">
          {[1, 2, 3].map((i) => (
            <div key={i} className="px-2 space-y-1.5">
              <Skeleton className="w-12 h-6 mx-auto rounded" />
              <Skeleton className="w-14 h-2.5 mx-auto rounded" />
            </div>
          ))}
        </div>
        <Skeleton className="w-full h-1.5 rounded-full mt-3.5" />
      </div>

      <div className="rounded-[20px] bg-[#0F172A] p-4 shadow-md space-y-3 lg:col-span-4 lg:h-full">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <Skeleton className="w-24 h-3 rounded bg-white/15" />
            <Skeleton className="w-36 h-5 rounded bg-white/20" />
          </div>
          <Skeleton className="w-20 h-8 rounded-full bg-white/20" />
        </div>
        <Skeleton className="w-48 h-3 rounded bg-white/10" />
      </div>

      <div className="lg:col-span-8">
        <Skeleton className="w-24 h-3 rounded mb-2.5" />
        <div className="grid grid-cols-2 gap-3 lg:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white dark:bg-card p-3.5 rounded-[16px] border border-[#E2E8F0] dark:border-border shadow-sm space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="w-8 h-8 rounded-xl" />
                <Skeleton className="w-14 h-4 rounded-full" />
              </div>
              <div className="space-y-1.5">
                <Skeleton className="w-20 h-3.5 rounded" />
                <Skeleton className="w-24 h-2.5 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-card rounded-[16px] border border-[#E2E8F0] dark:border-border p-4 shadow-sm flex items-center justify-between gap-3 lg:col-span-8">
        <div className="space-y-1.5 flex-1">
          <Skeleton className="w-44 h-4 rounded" />
          <Skeleton className="w-56 h-3 rounded" />
        </div>
        <Skeleton className="w-14 h-8 rounded-lg shrink-0" />
      </div>
    </div>
  );
};

export default DashboardSkeleton;
