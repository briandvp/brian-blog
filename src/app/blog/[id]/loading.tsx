export default function BlogPostLoading() {
  return (
    <div className="bg-stone-50 min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
        <div className="h-5 w-36 bg-gray-200 rounded mb-6" />
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="aspect-[16/9] max-h-[380px] bg-gray-200" />
          <div className="p-8 space-y-5">
            <div className="h-6 w-28 bg-gray-200 rounded-full" />
            <div className="h-10 w-4/5 bg-gray-200 rounded" />
            <div className="flex gap-4">
              <div className="h-4 w-24 bg-gray-200 rounded" />
              <div className="h-4 w-28 bg-gray-200 rounded" />
              <div className="h-4 w-20 bg-gray-200 rounded" />
            </div>
            <div className="space-y-3 pt-6">
              <div className="h-4 w-full bg-gray-200 rounded" />
              <div className="h-4 w-11/12 bg-gray-200 rounded" />
              <div className="h-4 w-5/6 bg-gray-200 rounded" />
              <div className="h-4 w-full bg-gray-200 rounded" />
              <div className="h-4 w-3/4 bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
