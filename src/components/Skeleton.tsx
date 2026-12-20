export default function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}

export function ProductCardSkeleton() {
  return (
    <div className="card">
      <div className="aspect-[3/4] skeleton" />
      <div className="p-4 space-y-3">
        <div className="h-4 skeleton w-3/4" />
        <div className="h-5 skeleton w-1/2" />
        <div className="flex gap-1.5">
          <div className="w-3.5 h-3.5 rounded-full skeleton" />
          <div className="w-3.5 h-3.5 rounded-full skeleton" />
          <div className="w-3.5 h-3.5 rounded-full skeleton" />
        </div>
      </div>
    </div>
  );
}
