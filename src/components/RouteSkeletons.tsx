import { Skeleton } from './LoadingSkeleton';

function HeaderSkeletonBar() {
  return (
    <div className="w-full bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between gap-4">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="hidden lg:block h-4 w-48" />
        <Skeleton className="hidden sm:block h-8 w-52" />
      </div>
      <div className="h-[52px] bg-brand/90" />
    </div>
  );
}

export function ArticleDetailSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      <HeaderSkeletonBar />
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-8">
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-3 w-3" />
          <Skeleton className="h-3 w-24" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Artículo principal */}
          <div className="lg:col-span-8">
            <Skeleton className="h-5 w-28 mb-5" />
            <Skeleton className="h-10 md:h-12 w-full mb-3" />
            <Skeleton className="h-10 md:h-12 w-4/5 mb-5" />
            <Skeleton className="h-5 w-3/4 mb-6" />

            {/* Autor y fecha */}
            <div className="flex items-center gap-4 py-4 border-y border-gray-100 mb-8">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-16 ml-auto" />
            </div>

            {/* Imagen principal */}
            <Skeleton className="w-full h-[300px] sm:h-[400px] md:h-[460px] mb-10" />

            {/* Cuerpo del artículo */}
            <div className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <div className="pt-2" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-10/12" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>

          {/* Sidebar relacionados */}
          <aside className="lg:col-span-4">
            <div className="flex items-center gap-4 mb-6">
              <Skeleton className="h-4 w-28" />
              <div className="flex-1 h-px bg-gray-100" />
            </div>
            <Skeleton className="h-8 w-full mb-6" />
            <div className="flex flex-col gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4 p-4 border border-gray-100">
                  <Skeleton className="w-20 h-20 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export function MediaGridSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      <HeaderSkeletonBar />
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-14">
        <div className="flex items-center gap-4 mb-8 border-b-2 border-gray-100 pb-4">
          <Skeleton className="h-6 w-48" />
          <div className="flex-1 h-px bg-gray-100" />
          <Skeleton className="h-4 w-28 hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="border border-gray-100 bg-white overflow-hidden">
              <Skeleton className="w-full aspect-video" />
              <div className="p-5 space-y-3">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-4/5" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function PodcastDetailSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      <HeaderSkeletonBar />
      <main className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14">
        <Skeleton className="h-4 w-36 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start mb-12">
          <Skeleton className="md:col-span-5 aspect-square w-full" />
          <div className="md:col-span-7 space-y-4">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-4 w-32" />
            <div className="space-y-2 pt-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <Skeleton className="h-12 w-48 mt-4" />
          </div>
        </div>
      </main>
    </div>
  );
}

export function SimplePageSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      <HeaderSkeletonBar />
      <main className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
        <div className="space-y-3 pt-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </main>
    </div>
  );
}
