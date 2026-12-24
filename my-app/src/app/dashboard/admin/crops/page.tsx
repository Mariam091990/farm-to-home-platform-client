"use client";

import { useEffect, useState } from "react";
import {
    Plus,
    Pencil,
    Trash2,
    Leaf,
    CheckCircle2,
    XCircle,
    Loader2,
} from "lucide-react";
import { toast } from "react-hot-toast";
import Image from "next/image";

interface Crop {
    _id: string;
    name: string;
    category: string;
    image: string;
    season: string;
    description: string;
    isActive: boolean;
    isUsedInBatch:boolean;
    createdAt: string;
}

const initialForm = {
    name: "",
    category: "",
    image: "",
    season: "",
    description: "",
};

const categories = [
    "Fruit",
    "Vegetable",
    "Rice & Grain",
    "Fish",
    "Honey & Dairy",
    "Spice",
];

export default function AdminCropsPage() {
    const [crops, setCrops] = useState<Crop[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formOpen, setFormOpen] = useState(false);
    const [editingCrop, setEditingCrop] = useState<Crop | null>(null);
    const [form, setForm] = useState(initialForm);

    const fetchCrops = async () => {
        try {
            setLoading(true);

            const response = await fetch("/api/admin/crops", {
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to fetch crops");
            }

            setCrops(result.data || []);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to load crops"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let cancelled = false;

        const loadCrops = async () => {
            try {
                const response = await fetch("/api/admin/crops", {
                    cache: "no-store",
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || "Failed to fetch crops");
                }

                if (!cancelled) {
                    setCrops(result.data || []);
                }
            } catch (error) {
                if (!cancelled) {
                    toast.error(
                        error instanceof Error
                            ? error.message
                            : "Failed to load crops"
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadCrops();

        return () => {
            cancelled = true;
        };
    }, []);

    const openAddModal = () => {
        setEditingCrop(null);
        setForm(initialForm);
        setFormOpen(true);
    };

    const openEditModal = (crop: Crop) => {
        setEditingCrop(crop);
        setForm({
            name: crop.name,
            category: crop.category,
            image: crop.image,
            season: crop.season,
            description: crop.description,
        });
        setFormOpen(true);
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        try {
            setSaving(true);

            const url = editingCrop
                ? `/api/admin/crops/${editingCrop._id}`
                : "/api/admin/crops";

            const response = await fetch(url, {
                method: editingCrop ? "PATCH" : "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(form),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to save crop");
            }

            toast.success(
                editingCrop
                    ? "Crop updated successfully"
                    : "Crop added successfully"
            );

            setFormOpen(false);
            setForm(initialForm);
            setEditingCrop(null);

            await fetchCrops();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleToggleStatus = async (crop: Crop) => {
        try {
            const response = await fetch(
                `/api/admin/crops/${crop._id}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        isActive: !crop.isActive,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to update status");
            }

            toast.success(
                crop.isActive
                    ? "Crop deactivated successfully"
                    : "Crop activated successfully"
            );

            await fetchCrops();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Unable to update crop status"
            );
        }
    };

    const handleDelete = async (crop: Crop) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${crop.name}"?`
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `/api/admin/crops/${crop._id}`,
                {
                    method: "DELETE",
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to delete crop");
            }

            toast.success("Crop deleted successfully");
            await fetchCrops();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Unable to delete crop"
            );
        }
    };

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Manage Crops
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage the crop master list available to operators.
                    </p>
                </div>

                <button
                    onClick={openAddModal}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
                >
                    <Plus size={18} />
                    Add Crop
                </button>
            </div>

            {/* Summary */}
            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border bg-white p-5">
                    <p className="text-sm text-gray-500">Total Crops</p>
                    <p className="mt-2 text-2xl font-bold">{crops.length}</p>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <p className="text-sm text-gray-500">Active Crops</p>
                    <p className="mt-2 text-2xl font-bold text-green-700">
                        {crops.filter((crop) => crop.isActive).length}
                    </p>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <p className="text-sm text-gray-500">Inactive Crops</p>
                    <p className="mt-2 text-2xl font-bold text-gray-500">
                        {crops.filter((crop) => !crop.isActive).length}
                    </p>
                </div>
            </div>

            {/* Crops Table */}
            <div className="overflow-hidden rounded-xl border bg-white">
                <div className="border-b px-5 py-4">
                    <h2 className="font-semibold text-gray-800">
                        All Crops
                    </h2>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center gap-2 py-16 text-gray-500">
                        <Loader2 className="animate-spin" size={20} />
                        Loading crops...
                    </div>
                ) : crops.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                        <Leaf size={40} className="text-green-600" />
                        <h3 className="mt-3 font-semibold text-gray-800">
                            No crops available
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Add your first crop to the master list.
                        </p>
                        <button
                            onClick={openAddModal}
                            className="mt-4 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
                        >
                            Add First Crop
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-4">Crop</th>
                                    <th className="px-5 py-4">Category</th>
                                    <th className="px-5 py-4">Season</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4 text-right">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {crops.map((crop) => (
                                    <tr key={crop._id} className="hover:bg-gray-50">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                {crop.image ? (
                                                    <Image
                                                        src={crop.image}
                                                        alt={crop.name}
                                                        className="h-12 w-12 rounded-lg object-cover"
                                                        height={100}
                                                        width={100}
                                                    />
                                                ) : (
                                                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-50">
                                                        <Leaf className="text-green-700" />
                                                    </div>
                                                )}

                                                <div>
                                                    <p className="font-semibold text-gray-800">
                                                        {crop.name}
                                                    </p>
                                                    <p className="max-w-xs truncate text-xs text-gray-500">
                                                        {crop.description}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-gray-600">
                                            {crop.category}
                                        </td>

                                        <td className="px-5 py-4 text-gray-600">
                                            {crop.season}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                                                    crop.isActive
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-gray-100 text-gray-600"
                                                }`}
                                            >
                                                {crop.isActive ? (
                                                    <CheckCircle2 size={13} />
                                                ) : (
                                                    <XCircle size={13} />
                                                )}
                                                {crop.isActive
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => openEditModal(crop)}
                                                    title="Edit crop"
                                                    className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    onClick={() => handleToggleStatus(crop)}
                                                    title={crop.isActive ? "Deactivate" : "Activate"}
                                                    className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 hover:bg-amber-100"
                                                >
                                                    {crop.isActive
                                                        ? "Deactivate"
                                                        : "Activate"}
                                                </button>

                                                {/* <button
                                                    onClick={() => handleDelete(crop)}
                                                    title="Delete crop"
                                                    className="rounded-lg bg-red-50 p-2 text-red-700 hover:bg-red-100"
                                                >
                                                    <Trash2 size={16} />
                                                </button> */}
<button
    type="button"
    disabled={crop.isUsedInBatch}
    onClick={() => handleDelete(crop)}
    title={
        crop.isUsedInBatch
            ? "Cannot delete: this crop is used in a batch"
            : "Delete crop"
    }
    className="rounded-lg bg-red-50 p-2 text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:hover:bg-gray-100"
>
    <Trash2 size={16} />
</button>

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add / Edit Modal */}
            {formOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b px-6 py-4">
                            <h2 className="text-lg font-bold text-gray-900">
                                {editingCrop ? "Edit Crop" : "Add New Crop"}
                            </h2>

                            <button
                                onClick={() => setFormOpen(false)}
                                className="text-2xl text-gray-400 hover:text-gray-700"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4 p-6">
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Crop Name *
                                </label>
                                <input
                                    required
                                    value={form.name}
                                    onChange={(event) =>
                                        setForm({ ...form, name: event.target.value })
                                    }
                                    placeholder="e.g. Himsagar Mango"
                                    className="w-full rounded-lg border px-3 py-2 outline-none focus:border-green-600"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Category *
                                </label>
                                <select
                                    required
                                    value={form.category}
                                    onChange={(event) =>
                                        setForm({ ...form, category: event.target.value })
                                    }
                                    className="w-full rounded-lg border px-3 py-2 outline-none focus:border-green-600"
                                >
                                    <option value="">Select category</option>
                                    {categories.map((category) => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            


<div>
    <label className="mb-1 block text-sm font-medium">
        Crop Image
    </label>

    <input
        type="file"
        accept="image/*"
        onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;

            if (file.size > 5 * 1024 * 1024) {
                toast.error("Image size must be less than 5 MB");
                event.target.value = "";
                return;
            }

            try {
                setSaving(true);

                const formData = new FormData();
                formData.append("image", file);

                const response = await fetch("/api/upload", {
                    method: "POST",
                    body: formData,
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || "Image upload failed");
                }

                setForm((previous) => ({
                    ...previous,
                    image: result.data.displayUrl || result.data.url,
                }));

                toast.success("Image uploaded successfully");
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Image upload failed"
                );
            } finally {
                setSaving(false);
            }
        }}
        className="w-full rounded-lg border px-3 py-2"
    />

    {form.image && (
        <Image
            src={form.image}
            alt="Crop preview"
            className="mt-3 h-24 w-24 rounded-lg object-cover"
            height={100}
            width={100}
             unoptimized
        />
    )}
</div>


                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Season *
                                </label>
                                <input
                                    required
                                    value={form.season}
                                    onChange={(event) =>
                                        setForm({ ...form, season: event.target.value })
                                    }
                                    placeholder="e.g. May to July"
                                    className="w-full rounded-lg border px-3 py-2 outline-none focus:border-green-600"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Description
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={(event) =>
                                        setForm({ ...form, description: event.target.value })
                                    }
                                    placeholder="Write a short crop description"
                                    className="w-full rounded-lg border px-3 py-2 outline-none focus:border-green-600"
                                />
                            </div>

                            <div className="flex justify-end gap-3 border-t pt-4">
                                <button
                                    type="button"
                                    onClick={() => setFormOpen(false)}
                                    className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-5 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60"
                                >
                                    {saving && (
                                        <Loader2 size={16} className="animate-spin" />
                                    )}
                                    {editingCrop ? "Save Changes" : "Add Crop"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}