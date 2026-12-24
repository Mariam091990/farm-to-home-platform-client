
import { Loader2 } from "lucide-react";

export default function BatchDetailsLoading() {
    return (
        <main className="min-h-screen bg-gray-50">
            <div className="mx-auto max-w-7xl px-6 py-12">
                <div className="flex min-h-100 flex-col items-center justify-center">
                    <Loader2
                        size={40}
                        className="animate-spin text-green-700"
                    />

                    <p className="mt-4 text-sm font-medium text-gray-500">
                        Loading harvest batch details...
                    </p>
                </div>
            </div>
        </main>
    );
}
