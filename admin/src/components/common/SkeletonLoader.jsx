export function CourseCardSkeleton() {
  return (
    <div className="glass-card rounded-2xl overflow-hidden p-4 space-y-4">
      <div className="h-40 w-full rounded-xl skeleton-shimmer" />
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="h-4 w-20 rounded-full skeleton-shimmer" />
          <div className="h-4 w-12 rounded-full skeleton-shimmer" />
        </div>
        <div className="h-5 w-3/4 rounded-lg skeleton-shimmer" />
        <div className="h-3.5 w-full rounded-lg skeleton-shimmer" />
        <div className="h-3.5 w-5/6 rounded-lg skeleton-shimmer" />
      </div>
      <div className="flex gap-2 pt-2">
        <div className="h-6 w-16 rounded-md skeleton-shimmer" />
        <div className="h-6 w-16 rounded-md skeleton-shimmer" />
        <div className="h-6 w-16 rounded-md skeleton-shimmer" />
      </div>
    </div>
  )
}

export function TableRowsSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl skeleton-shimmer shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded skeleton-shimmer" />
            <div className="h-3 w-1/2 rounded skeleton-shimmer" />
          </div>
          <div className="h-6 w-20 rounded-full skeleton-shimmer" />
          <div className="h-6 w-24 rounded-lg skeleton-shimmer" />
        </div>
      ))}
    </div>
  )
}
