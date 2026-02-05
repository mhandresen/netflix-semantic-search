export function SkeletonCard() {
  return (
    <div className="flex flex-col p-6 bg-[#1a1a1a] border border-gray-800 rounded-xl h-full space-y-4 animate-pulse">
      <div className="h-7 bg-gray-800 rounded w-3/4" />
      <div className="h-5 bg-gray-800 rounded w-16" />
      <div className="h-16 bg-gray-800 rounded w-24" />
      <div className="space-y-2 pt-2">
        <div className="h-4 bg-gray-800 rounded w-full" />
        <div className="h-4 bg-gray-800 rounded w-5/6" />
        <div className="h-4 bg-gray-800 rounded w-4/6" />
      </div>
    </div>
  )
}