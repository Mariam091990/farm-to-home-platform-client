
"use client";

import { useEffect, useState } from "react";

interface Batch {
    _id: string;
    title: string;
    cropName: string;
    operatorName: string;
    harvestDate: string;
    totalKg: number;
    availableKg: number;
    status: string;
}

export default function AdminBatchesPage() {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchBatches = async () => {
            try {
                const response = await fetch("/api/admin/batches");

                if (!response.ok) {
                    throw new Error("Failed to fetch batches");
                }

                const result = await response.json();
                setBatches(Array.isArray(result) ? result : result.data ?? []);
            } catch {
                setError("Unable to load batches.");
            } finally {
                setLoading(false);
            }
        };

        fetchBatches();
    }, []);

    const filteredBatches =
        filter === "all"
            ? batches
            : batches.filter((batch) => batch.status === filter);

    if (loading) {
        return <p className="p-6">Loading batches...</p>;
    }

    if (error) {
        return <p className="p-6 text-red-500">{error}</p>;
    }

    return (
        <section className="space-y-6 p-6">
            <div>
                <h1 className="text-2xl font-bold">All Batches</h1>
                <p className="text-muted-foreground">
                    View and monitor all batches registered on KrishiHaat.
                </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="font-medium">
                    Total batches: {batches.length}
                </p>

                <select
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    className="rounded-md border bg-background px-3 py-2"
                >
                    <option value="all">All Statuses</option>
                    <option value="open">Open</option>
                    <option value="dispatched">Dispatched</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                    <thead className="bg-muted">
                        <tr>
                            <th className="p-3 text-left">Batch</th>
                            <th className="p-3 text-left">Crop</th>
                            <th className="p-3 text-left">Operator</th>
                            <th className="p-3 text-left">Harvest Date</th>
                            <th className="p-3 text-left">Sold / Total (kg)</th>
                            <th className="p-3 text-left">Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredBatches.map((batch) => {
                            const soldKg = batch.totalKg - batch.availableKg;

                            return (
                                <tr key={batch._id} className="border-t">
                                    <td className="p-3">{batch.title}</td>
                                    <td className="p-3">{batch.cropName}</td>
                                    <td className="p-3">{batch.operatorName}</td>
                                    <td className="p-3">
                                        {new Date(batch.harvestDate).toLocaleDateString()}
                                    </td>
                                    <td className="p-3">
                                        {soldKg} / {batch.totalKg}
                                    </td>
                                    <td className="p-3 capitalize">{batch.status}</td>
                                </tr>
                            );
                        })}

                        {filteredBatches.length === 0 && (
                            <tr>
                                <td colSpan={6} className="p-6 text-center text-muted-foreground">
                                    No batches found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
