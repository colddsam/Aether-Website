export default function DownloadLoading() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
      <div className="h-4 w-48 animate-pulse rounded bg-raised" />
      <div className="mt-3 h-9 w-80 animate-pulse rounded bg-raised" />
      <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded bg-surface" />
      <div className="mt-10 rounded-md border border-line bg-surface p-6">
        <div className="grid grid-cols-3 gap-3">
          <div className="h-14 animate-pulse rounded bg-raised" />
          <div className="h-14 animate-pulse rounded bg-raised" />
          <div className="h-14 animate-pulse rounded bg-raised" />
        </div>
        <div className="mt-6 h-32 animate-pulse rounded bg-canvas" />
      </div>
    </div>
  );
}
