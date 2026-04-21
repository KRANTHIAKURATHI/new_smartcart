export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="aspect-square skeleton" />
      <div className="p-3.5 flex flex-col gap-2.5">
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="flex justify-between items-center mt-1">
          <div className="skeleton h-5 w-14 rounded" />
          <div className="skeleton w-8 h-8 rounded-lg" />
        </div>
      </div>
    </div>
  )
}
export function RowSkeleton({ rows=5 }) {
  return (
    <div>
      {Array.from({length:rows}).map((_,i) => (
        <div key={i} className="flex gap-3 px-4 py-3 border-b border-gray-100">
          <div className="skeleton w-9 h-9 rounded-lg shrink-0" />
          <div className="flex-1 flex flex-col gap-1.5">
            <div className="skeleton h-3 w-3/4 rounded" />
            <div className="skeleton h-3 w-1/2 rounded" />
          </div>
          <div className="skeleton h-4 w-14 rounded" />
        </div>
      ))}
    </div>
  )
}
