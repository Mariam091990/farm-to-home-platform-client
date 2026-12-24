
import Link from "next/link";
import {
    CheckCircle2,
    ArrowRight,
    ShoppingBag,
    Leaf,
    ShieldCheck,
} from "lucide-react";

export const instant = false;

interface PaymentSuccessPageProps {
    searchParams: Promise<{
        session_id?: string;
    }>;
}

export default async function PaymentSuccessPage({
    searchParams,
}: PaymentSuccessPageProps) {
    const { session_id } = await searchParams;

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-16 flex items-center justify-center">
            <div className="w-full max-w-lg">
                <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm sm:p-10">

                    <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-green-50">
                        <CheckCircle2
                            className="size-12 text-green-600"
                            strokeWidth={1.8}
                        />
                    </div>

                    <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-green-700">
                        Payment Completed
                    </p>

                    <h1 className="mb-4 text-3xl font-bold text-gray-900">
                        Thank You for Your Order!
                    </h1>

                    <p className="mx-auto mb-8 max-w-sm leading-7 text-gray-600">
                        Your payment has been submitted successfully.
                        Thank you for supporting local farmers through KrishiHaat.
                    </p>

                    <div className="mb-8 rounded-xl bg-green-50 p-5 text-left">
                        <div className="flex items-start gap-3">
                            <ShieldCheck className="mt-0.5 size-6 shrink-0 text-green-700" />

                            <div>
                                <h2 className="font-semibold text-green-900">
                                    Payment received
                                </h2>
                                <p className="mt-1 text-sm leading-6 text-green-800">
                                    Your payment is being processed and your
                                    order status will be updated after confirmation.
                                </p>
                            </div>
                        </div>
                    </div>

                    {session_id && (
                        <div className="mb-8 rounded-lg border border-gray-100 bg-gray-50 p-3 text-left">
                            <p className="text-xs font-medium text-gray-500">
                                Payment Reference
                            </p>
                            <p className="mt-1 break-all text-sm text-gray-700">
                                {session_id}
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
                            <ArrowRight className="size-4" />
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

                <p className="mt-6 text-center text-sm text-gray-500">
                    Thank you for choosing{" "}
                    <span className="font-semibold text-green-700">
                        KrishiHaat
                    </span>
                    .
                </p>
            </div>
        </main>
    );
}
