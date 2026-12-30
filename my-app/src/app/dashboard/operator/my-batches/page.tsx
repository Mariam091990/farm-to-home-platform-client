
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    Package,
    Plus,
    RefreshCw,
    CalendarDays,
    MapPin,
    Eye,
    Pencil,
    Trash2,
    Truck,
    CheckCircle,
    XCircle,
    X,
} from "lucide-react";
import toast from "react-hot-toast";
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
    hasConfirmedOrders: boolean;
}

type EditForm = {
    title: string;
    description: string;
    image: string;
    district: string;
    harvestDate: string;
    totalKg: number;
    pricePerKg: number;
    minOrderKg: number;
    deliveryCharge: number;
};

type Confirmation = {
    batch: Batch;
    action: "delete" | "cancel";
};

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

const initialForm: EditForm = {
    title: "",
    description: "",
    image: "",
    district: "",
    harvestDate: "",
    totalKg: 0,
    pricePerKg: 0,
    minOrderKg: 0,
    deliveryCharge: 0,
};

export default function MyBatchesPage() {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(false);

    const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
    const [editForm, setEditForm] = useState<EditForm>(initialForm);
    const [confirmation, setConfirmation] = useState<Confirmation | null>(
        null
    );

    const fetchBatches = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch("/api/operator/batches", {
                method: "GET",
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to fetch batches");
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
    }, []);

    useEffect(() => {
        let cancelled = false;

        const loadInitialBatches = async () => {
            try {
                const response = await fetch("/api/operator/batches", {
                    method: "GET",
                    cache: "no-store",
                });

                const result = await response.json();

                if (!cancelled) {
                    if (!response.ok || !result.success) {
                        setError(result.message || "Failed to fetch batches");
                    } else {
                        setBatches(result.data || []);
                    }
                    setLoading(false);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Something went wrong"
                    );
                    setLoading(false);
                }
            }
        };

        void loadInitialBatches();

        return () => {
            cancelled = true;
        };
    }, []);

    const counts = {
        all: batches.length,
        open: batches.filter((b) => b.status === "open").length,
        dispatched: batches.filter((b) => b.status === "dispatched").length,
        delivered: batches.filter((b) => b.status === "delivered").length,
        cancelled: batches.filter((b) => b.status === "cancelled").length,
    };

    const handleEdit = (batch: Batch) => {
        if (batch.status !== "open") return;

        setEditingBatch(batch);

        setEditForm({
            title: batch.title,
            description: batch.description,
            image: batch.image,
            district: batch.district,
            harvestDate: batch.harvestDate.slice(0, 10),
            totalKg: batch.totalKg,
            pricePerKg: batch.pricePerKg,
            minOrderKg: batch.minOrderKg,
            deliveryCharge: batch.deliveryCharge,
        });
    };

    const handleSaveEdit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!editingBatch) return;

        const soldKg =
            editingBatch.totalKg - editingBatch.availableKg;

        if (Number(editForm.totalKg) < soldKg) {
            toast.error(`Total quantity cannot be less than ${soldKg} kg already sold.`);
            return;
        }

        if (Number(editForm.minOrderKg) > Number(editForm.totalKg)) {
            toast.error("Minimum order cannot exceed total quantity.");
            return;
        }

        try {
            setActionLoading(true);

            const response = await fetch(
                `/api/operator/batches/${editingBatch._id}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        ...editForm,
                        totalKg: Number(editForm.totalKg),
                        pricePerKg: Number(editForm.pricePerKg),
                        minOrderKg: Number(editForm.minOrderKg),
                        deliveryCharge: Number(editForm.deliveryCharge),
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to update batch");
            }

            setBatches((previous) =>
                previous.map((batch) =>
                    batch._id === editingBatch._id
                        ? result.data
                        : batch
                )
            );

            setEditingBatch(null);
            toast.success("Batch updated successfully.");
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Failed to update batch"
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleStatusChange = async (
        batch: Batch,
        status: "dispatched" | "delivered"
    ) => {
        try {
            setActionLoading(true);

            const response = await fetch(
                `/api/operator/batches/${batch._id}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ status }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to update batch status"
                );
            }

            setBatches((previous) =>
                previous.map((item) =>
                    item._id === batch._id ? result.data : item
                )
            );
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Failed to update status"
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleConfirmation = async () => {
        if (!confirmation) return;

        const { batch, action } = confirmation;

        try {
            setActionLoading(true);

            const response =
                action === "delete"
                    ? await fetch(
                        `/api/operator/batches/${batch._id}`,
                        { method: "DELETE" }
                    )
                    : await fetch(
                        `/api/operator/batches/${batch._id}/status`,
                        {
                            method: "PATCH",
                            headers: {
                                "Content-Type": "application/json",
                            },
                            body: JSON.stringify({
                                status: "cancelled",
                            }),
                        }
                    );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message ||
                    `Failed to ${action} batch`
                );
            }

            if (action === "delete") {
                setBatches((previous) =>
                    previous.filter((item) => item._id !== batch._id)
                );
            } else {
                setBatches((previous) =>
                    previous.map((item) =>
                        item._id === batch._id ? result.data : item
                    )
                );
            }

            setConfirmation(null);
            toast.success(
                action === "delete"
                    ? "Batch deleted successfully."
                    : "Batch cancelled successfully."
            );
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : `Failed to ${action} batch`
            );
        } finally {
            setActionLoading(false);
        }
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
                    onClick={() => void fetchBatches()}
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
                        <p className="text-sm text-gray-500">{item.label}</p>
                        <p className="mt-2 text-2xl font-bold text-gray-900">
                            {item.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Batch table */}
            <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
                <div className="flex items-center justify-between border-b p-4">
                    <h2 className="font-semibold text-gray-800">
                        Your Batches ({batches.length})
                    </h2>

                    <button
                        onClick={() => void fetchBatches()}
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
                        <table className="w-full min-w-250 text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-4">Batch</th>
                                    <th className="px-5 py-4">Harvest Date</th>
                                    <th className="px-5 py-4">Sold / Total</th>
                                    <th className="px-5 py-4">Price / KG</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Actions</th>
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

                                            <td className="px-5 py-4 text-gray-600">
                                                <span className="flex items-center gap-2">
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
                                                <div className="flex min-w-60 flex-wrap gap-2">
                                                    <Link
                                                        href={`/dashboard/operator/my-batches/${batch._id}`}
                                                        className="rounded-lg border border-green-700 px-3 py-2 text-xs font-medium text-green-700 hover:bg-green-50"
                                                    >
                                                        <Eye size={14} className="mr-1 inline" />
                                                        View Orders
                                                    </Link>

                                                    {batch.status === "open" && (
                                                        <>
                                                            {/* <button
                                                                disabled={actionLoading}
                                                                onClick={() =>
                                                                    void handleStatusChange(batch, "dispatched")
                                                                }
                                                                className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
                                                            >
                                                                <Truck size={14} className="mr-1 inline" />
                                                                Mark Dispatched
                                                            </button> */}
                                                            <button
                                                                disabled={actionLoading || !batch.hasConfirmedOrders}
                                                                title={
                                                                    !batch.hasConfirmedOrders
                                                                        ? "At least one confirmed order is required to dispatch this batch."
                                                                        : "Mark batch as dispatched"
                                                                }
                                                                onClick={() =>
                                                                    void handleStatusChange(batch, "dispatched")
                                                                }
                                                                className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
                                                            >
                                                                <Truck size={14} className="mr-1 inline" />
                                                                Mark Dispatched
                                                            </button>

                                                            <button
                                                                disabled={actionLoading}
                                                                onClick={() => handleEdit(batch)}
                                                                className="rounded-lg border px-3 py-2 text-xs font-medium hover:bg-gray-50 disabled:opacity-50"
                                                            >
                                                                <Pencil size={14} className="mr-1 inline" />
                                                                Edit
                                                            </button>

                                                            <button
                                                                disabled={actionLoading}
                                                                onClick={() =>
                                                                    setConfirmation({
                                                                        batch,
                                                                        action: "cancel",
                                                                    })
                                                                }
                                                                className="rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                                                            >
                                                                <XCircle size={14} className="mr-1 inline" />
                                                                Cancel
                                                            </button>

                                                            <button
                                                                disabled={actionLoading || batch.hasConfirmedOrders}
                                                                title={
                                                                    batch.hasConfirmedOrders
                                                                        ? "Cannot delete a batch with confirmed orders."
                                                                        : "Delete batch"
                                                                }
                                                                onClick={() =>
                                                                    setConfirmation({
                                                                        batch,
                                                                        action: "delete",
                                                                    })
                                                                }
                                                                className="rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                                                            >
                                                                <Trash2 size={14} className="mr-1 inline" />
                                                                Delete
                                                            </button>
                                                        </>
                                                    )}

                                                    {batch.status === "dispatched" && (
                                                        <button
                                                            disabled={actionLoading}
                                                            onClick={() =>
                                                                void handleStatusChange(batch, "delivered")
                                                            }
                                                            className="rounded-lg bg-purple-600 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
                                                        >
                                                            <CheckCircle size={14} className="mr-1 inline" />
                                                            Mark Delivered
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Edit modal */}
            {editingBatch && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-8 w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">
                                Edit Batch
                            </h2>
                            <button
                                onClick={() => setEditingBatch(null)}
                                className="rounded-lg p-2 hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSaveEdit}
                            className="space-y-4"
                        >
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Batch Title
                                </label>
                                <input
                                    required
                                    value={editForm.title}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            title: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Description
                                </label>
                                <textarea
                                    required
                                    rows={3}
                                    value={editForm.description}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            description: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Image URL
                                </label>
                                <input
                                    required
                                    type="url"
                                    value={editForm.image}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            image: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border px-3 py-2"
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        District
                                    </label>
                                    <input
                                        required
                                        value={editForm.district}
                                        onChange={(e) =>
                                            setEditForm({
                                                ...editForm,
                                                district: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border px-3 py-2"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Harvest Date
                                    </label>
                                    <input
                                        required
                                        type="date"
                                        min={new Date().toLocaleDateString("en-CA")}
                                        value={editForm.harvestDate}
                                        onChange={(e) =>
                                            setEditForm({
                                                ...editForm,
                                                harvestDate: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border px-3 py-2"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Total Quantity (kg)
                                    </label>
                                    <input
                                        required
                                        type="number"
                                        min={Math.max(
                                            1,
                                            editingBatch.totalKg -
                                            editingBatch.availableKg
                                        )}
                                        value={editForm.totalKg}
                                        onChange={(e) =>
                                            setEditForm({
                                                ...editForm,
                                                totalKg: Number(e.target.value),
                                            })
                                        }
                                        className="w-full rounded-lg border px-3 py-2"
                                    />
                                    <p className="mt-1 text-xs text-gray-500">
                                        Already sold: {editingBatch.totalKg - editingBatch.availableKg} kg
                                    </p>
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Price per kg (BDT)
                                    </label>
                                    <input
                                        required
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={editForm.pricePerKg}
                                        onChange={(e) =>
                                            setEditForm({
                                                ...editForm,
                                                pricePerKg: Number(e.target.value),
                                            })
                                        }
                                        className="w-full rounded-lg border px-3 py-2"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Minimum Order (kg)
                                    </label>
                                    <input
                                        required
                                        type="number"
                                        min="1"
                                        value={editForm.minOrderKg}
                                        onChange={(e) =>
                                            setEditForm({
                                                ...editForm,
                                                minOrderKg: Number(e.target.value),
                                            })
                                        }
                                        className="w-full rounded-lg border px-3 py-2"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Delivery Charge (BDT)
                                    </label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={editForm.deliveryCharge}
                                        onChange={(e) =>
                                            setEditForm({
                                                ...editForm,
                                                deliveryCharge: Number(e.target.value),
                                            })
                                        }
                                        className="w-full rounded-lg border px-3 py-2"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 border-t pt-4">
                                <button
                                    type="button"
                                    onClick={() => setEditingBatch(null)}
                                    className="rounded-lg border px-4 py-2"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="rounded-lg bg-green-700 px-5 py-2 text-white disabled:opacity-50"
                                >
                                    {actionLoading ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete / Cancel confirmation modal */}
            {confirmation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-gray-900">
                                {confirmation.action === "delete"
                                    ? "Delete Batch?"
                                    : "Cancel Batch?"}
                            </h2>
                            <button
                                onClick={() => setConfirmation(null)}
                                className="rounded-lg p-2 hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <p className="text-sm text-gray-600">
                            Are you sure you want to{" "}
                            {confirmation.action}{" "}
                            <strong>{confirmation.batch.title}</strong>?
                        </p>

                        {confirmation.action === "cancel" && (
                            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                                Confirmed orders will be cancelled and their
                                payment status will become Refund Pending.
                                Actual Stripe refunds must be processed
                                separately.
                            </p>
                        )}

                        {confirmation.action === "delete" && (
                            <p className="mt-3 text-sm text-gray-500">
                                Batches with confirmed orders cannot be deleted.
                            </p>
                        )}

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setConfirmation(null)}
                                disabled={actionLoading}
                                className="rounded-lg border px-4 py-2"
                            >
                                Keep Batch
                            </button>
                            <button
                                onClick={() => void handleConfirmation()}
                                disabled={actionLoading}
                                className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white disabled:opacity-50"
                            >
                                {actionLoading
                                    ? "Please wait..."
                                    : confirmation.action === "delete"
                                        ? "Delete Batch"
                                        : "Confirm Cancellation"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
