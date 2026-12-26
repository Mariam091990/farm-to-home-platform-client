
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Package, ShoppingBag } from "lucide-react";

interface Order {
    _id: string;
    batchTitle: string;
    cropName: string;
    image: string;
    farmName: string;
    quantityKg: number;
    totalAmount: number;
    harvestDate: string;
    status: string;
    paymentStatus: string;
    tranId: string;
    createdAt: string;
}

const statusStyles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    confirmed: "bg-blue-100 text-blue-700",
    dispatched: "bg-indigo-100 text-indigo-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-gray-100 text-gray-700",
    failed: "bg-red-100 text-red-700",
};

const paymentStyles: Record<string, string> = {
    unpaid: "bg-amber-100 text-amber-700",
    paid: "bg-green-100 text-green-700",
    refund_pending: "bg-orange-100 text-orange-700",
};

const paymentLabels: Record<string, string> = {
    unpaid: "Unpaid",
    paid: "Paid",
    refund_pending: "Refund Pending",
};

const filters = [
    "all",
    "confirmed",
    "dispatched",
    "delivered",
    "cancelled",
    "failed",
];

export default function MyOrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const fetchOrders = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await fetch(
                    `/api/orders?status=${filter}`,
                    { cache: "no-store" }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || "Failed to fetch orders");
                }

                if (active) {
                    setOrders(result.data);
                }
            } catch (error) {
                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Something went wrong"
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchOrders();

        return () => {
            active = false;
        };
    }, [filter]);

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });

    const formatAmount = (amount: number) =>
        new Intl.NumberFormat("en-BD", {
            style: "currency",
            currency: "BDT",
            maximumFractionDigits: 2,
        }).format(amount);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    My Orders
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Track your harvest orders and payment status.
                </p>
            </div>

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <p className="font-semibold text-gray-700">
                    Your Orders ({orders.length})
                </p>

                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-600"
                >
                    {filters.map((status) => (
                        <option key={status} value={status}>
                            {status === "all"
                                ? "All Orders"
                                : status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                    ))}
                </select>
            </div>

            {loading ? (
                <div className="rounded-xl border bg-white p-12 text-center text-gray-500">
                    Loading your orders...
                </div>
            ) : error ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-600">
                    {error}
                </div>
            ) : orders.length === 0 ? (
                <div className="rounded-xl border bg-white px-6 py-16 text-center">
                    <ShoppingBag className="mx-auto size-12 text-gray-300" />
                    <h2 className="mt-4 text-lg font-semibold text-gray-800">
                        No orders found
                    </h2>
                    <p className="mt-2 text-sm text-gray-500">
                        Your orders will appear here after you place a pre-order.
                    </p>
                </div>
            ) : (
                <>
                    {/* Desktop table */}
                    <div className="hidden overflow-x-auto rounded-xl border bg-white md:block">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-4">Batch</th>
                                    <th className="px-5 py-4">Quantity</th>
                                    <th className="px-5 py-4">Total</th>
                                    <th className="px-5 py-4">Harvest Date</th>
                                    <th className="px-5 py-4">Order Status</th>
                                    <th className="px-5 py-4">Payment</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {orders.map((order) => (
                                    <tr key={order._id}>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                                    <Image
                                                        src={order.image}
                                                        alt={order.batchTitle}
                                                        fill
                                                        sizes="48px"
                                                        className="object-cover"
                                                    />
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-800">
                                                        {order.batchTitle}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {order.farmName}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            {order.quantityKg} kg
                                        </td>
                                        <td className="px-5 py-4 font-semibold">
                                            {formatAmount(order.totalAmount)}
                                        </td>
                                        <td className="px-5 py-4">
                                            {formatDate(order.harvestDate)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[order.status] ?? "bg-gray-100 text-gray-700"}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${paymentStyles[order.paymentStatus] ?? "bg-gray-100 text-gray-700"}`}>
                                                {paymentLabels[order.paymentStatus] ?? order.paymentStatus}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile cards */}
                    <div className="space-y-4 md:hidden">
                        {orders.map((order) => (
                            <div
                                key={order._id}
                                className="rounded-xl border bg-white p-4 shadow-sm"
                            >
                                <div className="flex gap-3">
                                    <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                        <Image
                                            src={order.image}
                                            alt={order.batchTitle}
                                            fill
                                            sizes="64px"
                                            className="object-cover"
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h2 className="font-semibold text-gray-900">
                                            {order.batchTitle}
                                        </h2>
                                        <p className="text-sm text-gray-500">
                                            {order.farmName}
                                        </p>
                                        <p className="mt-1 font-semibold text-green-700">
                                            {formatAmount(order.totalAmount)}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                        <p className="text-gray-500">Quantity</p>
                                        <p className="font-medium">{order.quantityKg} kg</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Harvest date</p>
                                        <p className="font-medium">{formatDate(order.harvestDate)}</p>
                                    </div>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-2">
                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[order.status] ?? "bg-gray-100 text-gray-700"}`}>
                                        {order.status}
                                    </span>
                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${paymentStyles[order.paymentStatus] ?? "bg-gray-100 text-gray-700"}`}>
                                        {paymentLabels[order.paymentStatus] ?? order.paymentStatus}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
