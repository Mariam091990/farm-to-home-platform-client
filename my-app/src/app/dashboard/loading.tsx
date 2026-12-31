
export default function DashboardLoading() {
    return (
        <div className="min-h-screen animate-pulse space-y-8">
            {/* Page heading */}
            <div className="space-y-3">
                <div className="h-8 w-48 rounded-lg bg-stone-200" />
                <div className="h-4 w-72 max-w-full rounded bg-stone-100" />
            </div>

            {/* Dashboard cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3].map((item) => (
                    <div
                        key={item}
                        className="rounded-xl border border-stone-200 bg-white p-6"
                    >
                        <div className="mb-5 h-11 w-11 rounded-lg bg-green-100" />
                        <div className="mb-3 h-5 w-32 rounded bg-stone-200" />
                        <div className="h-8 w-20 rounded bg-stone-100" />
                    </div>
                ))}
            </div>

            {/* Main content skeleton */}
            <div className="rounded-xl border border-stone-200 bg-white p-6">
                <div className="mb-6 h-6 w-40 rounded bg-stone-200" />

                <div className="space-y-5">
                    {[1, 2, 3, 4].map((item) => (
                        <div
                            key={item}
                            className="flex items-center gap-4"
                        >
                            <div className="h-12 w-12 rounded-full bg-stone-100" />
                            <div className="flex-1 space-y-2">
                                <div className="h-4 w-1/3 rounded bg-stone-200" />
                                <div className="h-3 w-1/2 rounded bg-stone-100" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
