
import Link from "next/link";
import { Suspense } from "react";
import {
    XCircle,
    RefreshCw,
    ShoppingBag,
    Headset,
} from "lucide-react";

interface PaymentFailPageProps {
    searchParams: Promise<{
        orderId?: string;
    }>;
}

export default function PaymentFailPage({
    searchParams,
}: PaymentFailPageProps) {
    return (
        <Suspense fallback={<PaymentFailLoading />}>
            <PaymentFailContent searchParams={searchParams} />
        </Suspense>
    );
}

async function PaymentFailContent({
    searchParams,
}: PaymentFailPageProps) {
    const { orderId } = await searchParams;

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-16">
            <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm sm:p-10">
                <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-red-50">
                    <XCircle className="size-12 text-red-600" strokeWidth={1.8} />
                </div>

                <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-red-600">
                    Payment Unsuccessful
                </p>

                <h1 className="mb-4 text-3xl font-bold text-gray-900">
                    Payment Failed
                </h1>

                <p className="mx-auto mb-8 max-w-sm leading-7 text-gray-600">
                    Unfortunately, we couldn&apos;t complete your payment.
                    Your order has not been confirmed. Please try again.
                </p>

                <div className="mb-8 rounded-xl bg-red-50 p-5 text-left">
                    <div className="flex items-start gap-3">
                        <RefreshCw className="mt-0.5 size-6 shrink-0 text-red-600" />

                        <div>
                            <h2 className="font-semibold text-red-900">
                                What can you do?
                            </h2>

                            <p className="mt-1 text-sm leading-6 text-red-800">
                                Check your payment details or try another
                                payment method. If money was deducted,
                                contact support before paying again.
                            </p>
                        </div>
                    </div>
                </div>

                {orderId && (
                    <div className="mb-8 rounded-lg border border-gray-100 bg-gray-50 p-3 text-left">
                        <p className="text-xs font-medium text-gray-500">
                            Order Reference
                        </p>

                        <p className="mt-1 break-all text-sm text-gray-700">
                            {orderId}
                        </p>
                    </div>
                )}

                <div className="flex flex-col gap-3">
                    <Link
                        href="/dashboard/user"
                        className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-6 py-3.5 font-semibold text-white transition hover:bg-green-800"
                    >
                        <ShoppingBag className="size-5" />
                        View My Orders
                    </Link>

                    <Link
                        href="/batches"
                        className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-6 py-3.5 font-semibold text-gray-700 transition hover:bg-gray-50"
                    >
                        <RefreshCw className="size-5 text-green-700" />
                        Try Shopping Again
                    </Link>
                </div>
            </div>

            <p className="sr-only">
                <Headset />
            </p>
        </main>
    );
}

function PaymentFailLoading() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50">
            <p className="text-gray-600">
                Loading payment information...
            </p>
        </main>
    );
}
