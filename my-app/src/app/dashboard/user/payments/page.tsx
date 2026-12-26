
"use client";

import { useEffect, useState } from "react";
import {
    CreditCard,
    RefreshCw,
    ReceiptText,
    CalendarDays,
} from "lucide-react";

type PaymentStatus = "PENDING" | "VALID" | "FAILED" | "CANCELLED";

interface Payment {
    _id: string;
    cropName: string;
    amount: number;
    currency: string;
    tranId: string;
    status: PaymentStatus;
    createdAt: string;
    orderId?: {
        batchTitle?: string;
    };
}

type FilterStatus = "ALL" | PaymentStatus;

const filters: FilterStatus[] = [
    "ALL",
    "VALID",
    "PENDING",
    "FAILED",
    "CANCELLED",
];

const statusStyles: Record<PaymentStatus, string> = {
    VALID: "bg-green-100 text-green-700",
    PENDING: "bg-yellow-100 text-yellow-700",
    FAILED: "bg-red-100 text-red-700",
    CANCELLED: "bg-gray-100 text-gray-700",
};

export default function MyPaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [activeFilter, setActiveFilter] = useState<FilterStatus>("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isActive = true;

        const fetchPayments = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch("/api/payments", {
                    method: "GET",
                    cache: "no-store",
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to load payment history"
                    );
                }

                if (isActive) {
                    setPayments(result.data || []);
                }
            } catch (err) {
                if (isActive) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Something went wrong"
                    );
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        fetchPayments();

        return () => {
            isActive = false;
        };
    }, []);

    const filteredPayments =
        activeFilter === "ALL"
            ? payments
            : payments.filter(
                  (payment) => payment.status === activeFilter
              );

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });

    const formatAmount = (amount: number, currency: string) =>
        new Intl.NumberFormat("en-BD", {
            style: "currency",
            currency: currency || "BDT",
            maximumFractionDigits: 2,
        }).format(amount);

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        My Payments
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        View and track all your payment transactions.
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                    <CreditCard size={18} />
                    Secure payments via Stripe
                </div>
            </div>

            {/* Payment Summary */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Total Transactions
                        </p>
                        <ReceiptText className="text-gray-400" size={20} />
                    </div>
                    <p className="mt-3 text-2xl font-bold text-gray-900">
                        {payments.length}
                    </p>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Successful Payments
                    </p>
                    <p className="mt-3 text-2xl font-bold text-green-600">
                        {payments.filter((p) => p.status === "VALID").length}
                    </p>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Total Amount Paid
                    </p>
                    <p className="mt-3 text-2xl font-bold text-gray-900">
                        {formatAmount(
                            payments
                                .filter((p) => p.status === "VALID")
                                .reduce((sum, p) => sum + p.amount, 0),
                            "BDT"
                        )}
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
                {filters.map((filter) => (
                    <button
                        key={filter}
                        onClick={() => setActiveFilter(filter)}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                            activeFilter === filter
                                ? "bg-green-700 text-white"
                                : "border bg-white text-gray-600 hover:bg-gray-50"
                        }`}
                    >
                        {filter === "ALL" ? "All Payments" : filter}
                    </button>
                ))}
            </div>

            {/* Payment History */}
            <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
                <div className="border-b px-5 py-4">
                    <h2 className="font-semibold text-gray-900">
                        Payment History
                    </h2>
                </div>

                {loading ? (
                    <div className="flex justify-center py-16">
                        <RefreshCw className="animate-spin text-green-700" />
                    </div>
                ) : error ? (
                    <div className="px-5 py-12 text-center">
                        <p className="text-sm text-red-600">{error}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-3 text-sm font-medium text-green-700 hover:underline"
                        >
                            Try again
                        </button>
                    </div>
                ) : filteredPayments.length === 0 ? (
                    <div className="px-5 py-16 text-center">
                        <CreditCard
                            size={36}
                            className="mx-auto text-gray-300"
                        />
                        <h3 className="mt-3 font-semibold text-gray-800">
                            No payments found
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Your payment transactions will appear here.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-500">
                                    <tr>
                                        <th className="px-5 py-4 font-medium">
                                            Crop / Batch
                                        </th>
                                        <th className="px-5 py-4 font-medium">
                                            Transaction ID
                                        </th>
                                        <th className="px-5 py-4 font-medium">
                                            Amount
                                        </th>
                                        <th className="px-5 py-4 font-medium">
                                            Method
                                        </th>
                                        <th className="px-5 py-4 font-medium">
                                            Date
                                        </th>
                                        <th className="px-5 py-4 font-medium">
                                            Status
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y">
                                    {filteredPayments.map((payment) => (
                                        <tr key={payment._id}>
                                            <td className="px-5 py-4">
                                                <p className="font-medium text-gray-900">
                                                    {payment.cropName}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    {payment.orderId?.batchTitle ||
                                                        "Farm batch"}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 font-mono text-xs text-gray-600">
                                                {payment.tranId}
                                            </td>

                                            <td className="px-5 py-4 font-semibold text-gray-900">
                                                {formatAmount(
                                                    payment.amount,
                                                    payment.currency
                                                )}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                Stripe
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                <span className="flex items-center gap-2">
                                                    <CalendarDays size={15} />
                                                    {formatDate(
                                                        payment.createdAt
                                                    )}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                        statusStyles[
                                                            payment.status
                                                        ]
                                                    }`}
                                                >
                                                    {payment.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Cards */}
                        <div className="divide-y md:hidden">
                            {filteredPayments.map((payment) => (
                                <div
                                    key={payment._id}
                                    className="space-y-3 p-5"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <h3 className="font-semibold text-gray-900">
                                                {payment.cropName}
                                            </h3>
                                            <p className="mt-1 text-xs text-gray-500">
                                                {payment.orderId?.batchTitle ||
                                                    "Farm batch"}
                                            </p>
                                        </div>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                statusStyles[payment.status]
                                            }`}
                                        >
                                            {payment.status}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Amount
                                            </p>
                                            <p className="mt-1 font-semibold text-gray-900">
                                                {formatAmount(
                                                    payment.amount,
                                                    payment.currency
                                                )}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Method
                                            </p>
                                            <p className="mt-1 text-gray-700">
                                                Stripe
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Transaction ID
                                            </p>
                                            <p className="mt-1 break-all font-mono text-xs text-gray-700">
                                                {payment.tranId}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Date
                                            </p>
                                            <p className="mt-1 text-gray-700">
                                                {formatDate(payment.createdAt)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {!loading && !error && filteredPayments.length > 0 && (
                    <div className="border-t px-5 py-3 text-xs text-gray-500">
                        Showing {filteredPayments.length} of {payments.length}{" "}
                        transactions
                    </div>
                )}
            </div>
        </div>
    );
}
