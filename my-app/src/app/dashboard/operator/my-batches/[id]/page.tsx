
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, RefreshCw } from "lucide-react";

interface Batch {
    _id: string;
    title: string;
    cropName: string;
    totalKg: number;
    availableKg: number;
    pricePerKg: number;
    harvestDate: string;
    status: string;
}

interface Order {
    _id: string;
    buyerName: string;
    buyerEmail: string;
    buyerPhone: string;
    deliveryDistrict: string;
    deliveryAddress: string;
    quantityKg: number;
    totalAmount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
}

interface BatchOrdersResponse {
    batch: Batch;
    orders: Order[];
    summary: {
        totalOrders: number;
        totalKgSold: number;
        kgLeft: number;
        revenue: number;
    };
}

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

const formatAmount = (amount: number) =>
    `৳${amount.toLocaleString("en-BD", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const statusStyle = (status: string) => {
    const styles: Record<string, string> = {
        pending: "bg-yellow-100 text-yellow-800",
        confirmed: "bg-blue-100 text-blue-800",
        dispatched: "bg-indigo-100 text-indigo-800",
        delivered: "bg-green-100 text-green-800",
        cancelled: "bg-red-100 text-red-800",
        failed: "bg-red-100 text-red-800",
        paid: "bg-green-100 text-green-800",
        unpaid: "bg-yellow-100 text-yellow-800",
        refund_pending: "bg-orange-100 text-orange-800",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
};

export default function BatchOrdersPage() {
    const params = useParams<{ id: string }>();
    const batchId = params.id;

    const [data, setData] = useState<BatchOrdersResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchBatchOrders = useCallback(async () => {
        try {
            setError("");

            const response = await fetch(
                `/api/operator/batches/${batchId}/orders`,
                { cache: "no-store" }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to fetch batch orders"
                );
            }

            setData(result.data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    }, [batchId]);

    useEffect(() => {
        if (!batchId) return;

        const timeoutId = window.setTimeout(() => {
            void fetchBatchOrders();
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, [batchId, fetchBatchOrders]);

    if (loading) {
        return (
            <div className="flex min-h-100 items-center justify-center">
                <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                Loading batch orders...
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="mx-auto mt-10 max-w-xl rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                <p className="text-red-600">
                    {error || "Batch information not found"}
                </p>

                <button
                    onClick={() => {
                        setLoading(true);
                        void fetchBatchOrders();
                    }}
                    className="mt-4 rounded-lg bg-green-700 px-5 py-2 text-white"
                >
                    Try Again
                </button>
            </div>
        );
    }

    const { batch, orders, summary } = data;

    return (
        <div className="space-y-6 p-4 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <Link
                        href="/dashboard/operator/my-batches"
                        className="mb-3 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-green-700"
                    >
                        <ArrowLeft size={16} />
                        Back to My Batches
                    </Link>

                    <h1 className="text-2xl font-bold text-gray-900">
                        {batch.title}
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        {batch.cropName} · Harvest date:{" "}
                        {formatDate(batch.harvestDate)}
                    </p>
                </div>

                <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${statusStyle(batch.status)}`}
                >
                    {batch.status}
                </span>
            </div>

            {/* Batch summary */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Total Orders</p>
                    <p className="mt-2 text-2xl font-bold">
                        {summary.totalOrders}
                    </p>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Total KG Sold</p>
                    <p className="mt-2 text-2xl font-bold">
                        {summary.totalKgSold} KG
                    </p>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">KG Left</p>
                    <p className="mt-2 text-2xl font-bold">
                        {summary.kgLeft} KG
                    </p>
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Revenue</p>
                    <p className="mt-2 text-2xl font-bold text-green-700">
                        {formatAmount(summary.revenue)}
                    </p>
                </div>
            </div>

            {/* Buyer orders */}
            <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Buyer Orders
                        </h2>
                        <p className="text-sm text-gray-500">
                            Orders placed for this batch
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            setLoading(true);
                            void fetchBatchOrders();
                        }}
                        className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
                    >
                        <RefreshCw size={15} />
                        Refresh
                    </button>
                </div>

                {orders.length === 0 ? (
                    <div className="p-10 text-center text-gray-500">
                        No orders have been placed for this batch yet.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-250 text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-4">Buyer</th>
                                    <th className="px-5 py-4">Phone</th>
                                    <th className="px-5 py-4">Delivery District</th>
                                    <th className="px-5 py-4">Address</th>
                                    <th className="px-5 py-4">Quantity</th>
                                    <th className="px-5 py-4">Amount</th>
                                    <th className="px-5 py-4">Order Status</th>
                                    <th className="px-5 py-4">Payment Status</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {orders.map((order) => (
                                    <tr key={order._id} className="hover:bg-gray-50">
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-gray-900">
                                                {order.buyerName}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {order.buyerEmail}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            {order.buyerPhone}
                                        </td>

                                        <td className="px-5 py-4">
                                            {order.deliveryDistrict}
                                        </td>

                                        <td className="max-w-60 px-5 py-4 whitespace-normal">
                                            {order.deliveryAddress}
                                        </td>

                                        <td className="px-5 py-4 font-medium">
                                            {order.quantityKg} KG
                                        </td>

                                        <td className="px-5 py-4 font-semibold">
                                            {formatAmount(order.totalAmount)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle(order.status)}`}
                                            >
                                                {order.status.replace("_", " ")}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle(order.paymentStatus)}`}
                                            >
                                                {order.paymentStatus.replace("_", " ")}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
