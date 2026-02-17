import { Skeleton } from '@/components/ui/skeleton';

interface LoadingSkeletonProps {
  count?: number;
  type?: 'card' | 'row' | 'form' | 'table' | 'cards';
}

export function LoadingSkeleton({ count = 3, type = 'card' }: LoadingSkeletonProps) {
  if (type === 'form') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-10 bg-slate-800" />
          <Skeleton className="h-10 bg-slate-800" />
          <Skeleton className="h-10 bg-slate-800" />
        </div>
        <Skeleton className="h-24 bg-slate-800" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-10 bg-slate-800" />
          <Skeleton className="h-10 bg-slate-800" />
        </div>
        <Skeleton className="h-10 bg-slate-800 w-32" />
      </div>
    );
  }

  if (type === 'row' || type === 'table') {
    return (
      <div className="space-y-2">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-3">
            <Skeleton className="h-4 w-12 bg-slate-800" />
            <Skeleton className="h-4 flex-1 bg-slate-800" />
            <Skeleton className="h-4 w-24 bg-slate-800" />
            <Skeleton className="h-4 w-20 bg-slate-800" />
            <Skeleton className="h-8 w-16 bg-slate-800" />
          </div>
        ))}
      </div>
    );
  }

  // card or cards
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-4 rounded-lg bg-slate-900/50 border border-slate-800">
          <Skeleton className="h-4 w-20 mb-2 bg-slate-800" />
          <Skeleton className="h-16 mb-3 bg-slate-800" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-16 bg-slate-800" />
            <Skeleton className="h-8 w-16 bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  );
}
