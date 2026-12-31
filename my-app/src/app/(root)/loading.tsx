
export default function PublicLoading() {
    return (
        <div className="min-h-screen animate-pulse bg-[#FAF9F6]">
            <div className="mx-auto max-w-7xl space-y-10 px-5 py-10 md:px-8">
                <div className="space-y-3">
                    <div className="h-10 w-2/3 rounded-lg bg-stone-200" />
                    <div className="h-4 w-1/2 rounded bg-stone-100" />
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3, 4, 5, 6].map((item) => (
                        <div
                            key={item}
                            className="overflow-hidden rounded-2xl border border-stone-200 bg-white"
                        >
                            <div className="h-48 bg-green-100" />
                            <div className="space-y-4 p-5">
                                <div className="h-5 w-3/4 rounded bg-stone-200" />
                                <div className="h-4 w-1/2 rounded bg-stone-100" />
                                <div className="h-10 rounded-lg bg-green-100" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
