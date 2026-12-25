
import Link from "next/link";
import { Suspense } from "react";
import {
    Ban,
    ShoppingBag,
    Leaf,
} from "lucide-react";

interface PaymentCancelPageProps {
    searchParams: Promise<{
        orderId?: string;
    }>;
}

export default function PaymentCancelPage({
    searchParams,
}: PaymentCancelPageProps) {
    return (
        <Suspense fallback={<PaymentCancelLoading />}>
            <PaymentCancelContent searchParams={searchParams} />
        </Suspense>
    );
}

async function PaymentCancelContent({
    searchParams,
}: PaymentCancelPageProps) {
    const { orderId } = await searchParams;

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-16">
            <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm sm:p-10">
                <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-amber-50">
                    <Ban className="size-12 text-amber-600" strokeWidth={1.8} />
                </div>

                <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-amber-700">
                    Checkout Cancelled
                </p>

                <h1 className="mb-4 text-3xl font-bold text-gray-900">
                    Payment Cancelled
                </h1>

                <p className="mx-auto mb-8 max-w-sm leading-7 text-gray-600">
                    You cancelled the payment process before completing
                    your purchase. Don&apos;t worry! Your order information
                    is still available.
                </p>

                <div className="mb-8 rounded-xl bg-amber-50 p-5 text-left">
                    <div className="flex items-start gap-3">
                        <ShoppingBag className="mt-0.5 size-6 shrink-0 text-amber-700" />

                        <div>
                            <h2 className="font-semibold text-amber-900">
                                Your order is not confirmed
                            </h2>

                            <p className="mt-1 text-sm leading-6 text-amber-800">
                                You can return to your orders and continue
                                with the payment process if the order is
                                still eligible for payment.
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
                        <Leaf className="size-5 text-green-700" />
                        Continue Shopping
                    </Link>
                </div>
            </div>
        </main>
    );
}

function PaymentCancelLoading() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50">
            <p className="text-gray-600">
                Loading payment information...
            </p>
        </main>
    );
}
