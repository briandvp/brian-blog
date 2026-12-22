export default function BlogLoading() {
  return (
    <div className="bg-stone-50 min-h-screen">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center animate-pulse">
          <div className="h-6 w-40 bg-gray-200 rounded-full mx-auto mb-4" />
          <div className="h-10 w-64 bg-gray-200 rounded mx-auto mb-4" />
          <div className="h-5 w-96 max-w-full bg-gray-200 rounded mx-auto" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-pulse">
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="h-10 bg-gray-200 rounded-lg flex-1 max-w-lg" />
            <div className="h-10 w-44 bg-gray-200 rounded-lg" />
          </div>
          <div className="flex flex-wrap gap-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-8 w-28 bg-gray-200 rounded-full" />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden"
            >
              <div className="h-52 bg-gray-200" />
              <div className="p-6 space-y-3">
                <div className="h-4 w-32 bg-gray-200 rounded" />
                <div className="h-6 w-5/6 bg-gray-200 rounded" />
                <div className="space-y-2">
                  <div className="h-4 w-full bg-gray-200 rounded" />
                  <div className="h-4 w-4/5 bg-gray-200 rounded" />
                </div>
                <div className="h-4 w-full bg-gray-100 rounded pt-4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
