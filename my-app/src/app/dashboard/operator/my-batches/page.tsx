
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    Package,
    Plus,
    RefreshCw,
    CalendarDays,
    MapPin,
    Eye,
} from "lucide-react";

interface Batch {
    _id: string;
    cropName: string;
    category: string;
    title: string;
    description: string;
    image: string;
    district: string;
    harvestDate: string;
    totalKg: number;
    availableKg: number;
    minOrderKg: number;
    deliveryCharge: number;
    pricePerKg: number;
    status: "open" | "dispatched" | "delivered" | "cancelled";
    operatorName: string;
    farmName: string;
}

const statusStyles: Record<Batch["status"], string> = {
    open: "bg-green-100 text-green-700",
    dispatched: "bg-blue-100 text-blue-700",
    delivered: "bg-purple-100 text-purple-700",
    cancelled: "bg-red-100 text-red-700",
};

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

export default function MyBatchesPage() {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchBatches = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch("/api/operator/batches", {
                method: "GET",
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to fetch batches"
                );
            }

            setBatches(result.data || []);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

  useEffect(() => {
    let isMounted = true;

    const loadBatches = async () => {
        try {
            const response = await fetch("/api/operator/batches", {
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to fetch batches");
            }

            if (isMounted) {
                setBatches(result.data || []);
            }
        } catch (error) {
            if (isMounted) {
                setError(
                    error instanceof Error
                        ? error.message
                        : "Something went wrong"
                );
            }
        } finally {
            if (isMounted) {
                setLoading(false);
            }
        }
    };

    loadBatches();

    return () => {
        isMounted = false;
    };
}, []);

    const counts = {
        all: batches.length,
        open: batches.filter((b) => b.status === "open").length,
        dispatched: batches.filter((b) => b.status === "dispatched").length,
        delivered: batches.filter((b) => b.status === "delivered").length,
        cancelled: batches.filter((b) => b.status === "cancelled").length,
    };

    if (loading) {
        return (
            <div className="flex min-h-100 items-center justify-center">
                <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                Loading your batches...
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                <p className="text-red-600">{error}</p>
                <button
                    onClick={fetchBatches}
                    className="mt-4 rounded-lg bg-green-700 px-5 py-2 text-white"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-4 md:p-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        My Batches
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage and monitor the batches you have added.
                    </p>
                </div>

                <Link
                    href="/dashboard/operator/add-batch"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-800"
                >
                    <Plus size={18} />
                    Add Batch
                </Link>
            </div>

            {/* Status summary */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {[
                    { label: "All Batches", value: counts.all },
                    { label: "Open", value: counts.open },
                    { label: "Dispatched", value: counts.dispatched },
                    { label: "Delivered", value: counts.delivered },
                    { label: "Cancelled", value: counts.cancelled },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="rounded-xl border bg-white p-4 shadow-sm"
                    >
                        <p className="text-sm text-gray-500">
                            {item.label}
                        </p>
                        <p className="mt-2 text-2xl font-bold text-gray-900">
                            {item.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Batch list */}
            <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
                <div className="flex items-center justify-between border-b p-4">
                    <h2 className="font-semibold text-gray-800">
                        Your Batches ({batches.length})
                    </h2>

                    <button
                        onClick={fetchBatches}
                        className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                    >
                        <RefreshCw size={15} />
                        Refresh
                    </button>
                </div>

                {batches.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
                        <Package className="mb-3 h-12 w-12 text-gray-300" />
                        <h3 className="text-lg font-semibold text-gray-700">
                            No batches yet
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            You have not added any batches yet.
                        </p>
                        <Link
                            href="/dashboard/operator/add-batch"
                            className="mt-5 rounded-lg bg-green-700 px-5 py-2.5 text-white"
                        >
                            Add Your First Batch
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full  min-w-[950px]text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-4">Batch</th>
                                    <th className="px-5 py-4">Harvest Date</th>
                                    <th className="px-5 py-4">Sold / Total</th>
                                    <th className="px-5 py-4">Price / KG</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {batches.map((batch) => {
                                    const soldKg =
                                        batch.totalKg - batch.availableKg;

                                    return (
                                        <tr
                                            key={batch._id}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                                        <Image
                                                            src={batch.image}
                                                            alt={batch.title}
                                                            fill
                                                            sizes="56px"
                                                            unoptimized
                                                            className="object-cover"
                                                        />
                                                    </div>

                                                    <div>
                                                        <p className="font-semibold text-gray-800">
                                                            {batch.title}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            {batch.cropName} · {batch.category}
                                                        </p>
                                                        <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                                                            <MapPin size={12} />
                                                            {batch.district}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="flex items-center gap-2 text-gray-600">
                                                    <CalendarDays size={15} />
                                                    {formatDate(batch.harvestDate)}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-medium text-gray-800">
                                                    {soldKg} / {batch.totalKg} kg
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {batch.availableKg} kg available
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 font-medium text-gray-800">
                                                ৳{batch.pricePerKg}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[batch.status]}`}
                                                >
                                                    {batch.status}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <Link
                                                    href={`/dashboard/operator/my-batches/${batch._id}`}
                                                    className="inline-flex items-center gap-2 rounded-lg border border-green-700 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-50"
                                                >
                                                    <Eye size={15} />
                                                    View Details
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
