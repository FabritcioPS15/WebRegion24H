export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="h-20 border-b border-gray-100 animate-pulse bg-gray-50" />
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center gap-4 mb-8 border-b-2 border-gray-100 pb-4">
          <div className="h-4 w-40 bg-gray-200 animate-pulse" />
          <div className="flex-1 h-px bg-gray-100" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="h-[400px] md:h-[600px] bg-gray-100 border border-gray-200 animate-pulse" />
          </div>
          <div className="flex flex-col gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4 border-b-2 border-gray-100 pb-6">
                <div className="flex-1 space-y-3">
                  <div className="h-3 w-20 bg-gray-200 animate-pulse" />
                  <div className="h-6 w-full bg-gray-200 animate-pulse" />
                  <div className="h-4 w-3/4 bg-gray-200 animate-pulse" />
                </div>
                <div className="w-24 h-24 bg-gray-200 animate-pulse shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
