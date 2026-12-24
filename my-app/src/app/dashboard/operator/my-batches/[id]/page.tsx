
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
    ArrowLeft,
    CalendarDays,
    MapPin,
    Scale,
    Leaf,
    RefreshCw,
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
    operatorEmail: string;
    farmName: string;
}

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

const statusStyles: Record<Batch["status"], string> = {
    open: "bg-green-100 text-green-700",
    dispatched: "bg-blue-100 text-blue-700",
    delivered: "bg-purple-100 text-purple-700",
    cancelled: "bg-red-100 text-red-700",
};

export default function BatchDetailsPage() {
    const params = useParams<{ id: string }>();
    const batchId = params.id;

    const [batch, setBatch] = useState<Batch | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchBatch = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch("/api/operator/batches", {
                    cache: "no-store",
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to fetch batch"
                    );
                }

                const selectedBatch = (result.data || []).find(
                    (item: Batch) => item._id === batchId
                );

                if (!selectedBatch) {
                    throw new Error(
                        "Batch not found or you do not have permission to view it."
                    );
                }

                setBatch(selectedBatch);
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

        if (batchId) {
            fetchBatch();
        }
    }, [batchId]);

    if (loading) {
        return (
            <div className="flex min-h-100 items-center justify-center">
                <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                Loading batch details...
            </div>
        );
    }

    if (error || !batch) {
        return (
            <div className="mx-auto mt-10 max-w-xl rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                <p className="text-red-600">
                    {error || "Batch not found"}
                </p>
                <Link
                    href="/dashboard/operator/my-batches"
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-white"
                >
                    <ArrowLeft size={16} />
                    Back to My Batches
                </Link>
            </div>
        );
    }

    const soldKg = batch.totalKg - batch.availableKg;

    return (
        <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
            {/* Back button */}
            <Link
                href="/dashboard/operator/my-batches"
                className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-green-700"
            >
                <ArrowLeft size={18} />
                Back to My Batches
            </Link>

            {/* Header */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Batch Details
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Complete information about your batch.
                    </p>
                </div>

                <span
                    className={`w-fit rounded-full px-4 py-2 text-sm font-semibold capitalize ${statusStyles[batch.status]}`}
                >
                    {batch.status}
                </span>
            </div>

            {/* Main batch information */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Image */}
                <div className="relative min-h-70 overflow-hidden rounded-2xl bg-gray-100 lg:min-h-100">
                    <Image
                        src={batch.image}
                        alt={batch.title}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        unoptimized
                        className="object-cover"
                    />
                </div>

                {/* Basic information */}
                <div className="space-y-5 rounded-2xl border bg-white p-6 shadow-sm">
                    <div>
                        <p className="text-sm text-green-700">
                            {batch.category}
                        </p>
                        <h2 className="mt-1 text-2xl font-bold text-gray-900">
                            {batch.title}
                        </h2>
                        <p className="mt-1 text-gray-500">
                            {batch.cropName}
                        </p>
                    </div>

                    <p className="leading-7 text-gray-600">
                        {batch.description}
                    </p>

                    <div className="grid grid-cols-2 gap-4 border-t pt-5">
                        <div>
                            <p className="text-xs text-gray-500">
                                <MapPin className="mr-1 inline" size={14} />
                                District
                            </p>
                            <p className="mt-1 font-semibold">
                                {batch.district}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                <CalendarDays className="mr-1 inline" size={14} />
                                Harvest Date
                            </p>
                            <p className="mt-1 font-semibold">
                                {formatDate(batch.harvestDate)}
                            </p>
                        </div>
                    </div>

                    <div className="border-t pt-5">
                        <p className="text-sm text-gray-500">
                            Price per KG
                        </p>
                        <p className="text-3xl font-bold text-green-700">
                            ৳{batch.pricePerKg}
                        </p>
                    </div>
                </div>
            </div>

            {/* Quantity and pricing */}
            <div className="rounded-2xl border bg-white p-6 shadow-sm">
                <h3 className="mb-5 flex items-center gap-2 text-lg font-bold">
                    <Scale className="text-green-700" />
                    Quantity & Pricing
                </h3>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            label: "Total Quantity",
                            value: `${batch.totalKg} KG`,
                        },
                        {
                            label: "Sold Quantity",
                            value: `${soldKg} KG`,
                        },
                        {
                            label: "Available Quantity",
                            value: `${batch.availableKg} KG`,
                        },
                        {
                            label: "Minimum Order",
                            value: `${batch.minOrderKg} KG`,
                        },
                        {
                            label: "Price per KG",
                            value: `৳${batch.pricePerKg}`,
                        },
                        {
                            label: "Delivery Charge",
                            value: `৳${batch.deliveryCharge}`,
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="rounded-xl bg-gray-50 p-4"
                        >
                            <p className="text-sm text-gray-500">
                                {item.label}
                            </p>
                            <p className="mt-2 text-lg font-bold text-gray-800">
                                {item.value}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Operator information */}
            <div className="rounded-2xl border bg-white p-6 shadow-sm">
                <h3 className="mb-5 flex items-center gap-2 text-lg font-bold">
                    <Leaf className="text-green-700" />
                    Operator Information
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <p className="text-sm text-gray-500">
                            Operator Name
                        </p>
                        <p className="mt-1 font-semibold">
                            {batch.operatorName}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">
                            Operator Email
                        </p>
                        <p className="mt-1 font-semibold">
                            {batch.operatorEmail}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">
                            Farm Name
                        </p>
                        <p className="mt-1 font-semibold">
                            {batch.farmName}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
