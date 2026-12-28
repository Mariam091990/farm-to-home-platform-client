
"use client";

import { useEffect, useState } from "react";

interface Payment {
    _id: string;
    tranId: string;
    buyerEmail: string;
    operatorEmail: string;
    cropName: string;
    amount: number;
    currency: string;
    status: "PENDING" | "VALID" | "FAILED" | "CANCELLED";
    createdAt: string;
}

export default function AdminTransactionsPage() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPayments = async () => {
            try {
                const response = await fetch("/api/admin/payments");

                if (!response.ok) {
                    throw new Error("Failed to fetch payments");
                }

                const result = await response.json();
                setPayments(result.data ?? []);
            } catch {
                setError("Unable to load transactions.");
            } finally {
                setLoading(false);
            }
        };

        fetchPayments();
    }, []);

    const filteredPayments =
        filter === "all"
            ? payments
            : payments.filter((payment) => payment.status === filter);

    const totalRevenue = payments
        .filter((payment) => payment.status === "VALID")
        .reduce((total, payment) => total + payment.amount, 0);

    if (loading) {
        return <p className="p-6">Loading transactions...</p>;
    }

    if (error) {
        return <p className="p-6 text-red-500">{error}</p>;
    }

    return (
        <section className="space-y-6 p-6">
            <div>
                <h1 className="text-2xl font-bold">Transactions</h1>
                <p className="text-muted-foreground">
                    Monitor all platform payment transactions.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border p-5">
                    <p className="text-sm text-muted-foreground">
                        Total Transactions
                    </p>
                    <h2 className="mt-2 text-2xl font-bold">
                        {payments.length}
                    </h2>
                </div>

                <div className="rounded-lg border p-5">
                    <p className="text-sm text-muted-foreground">
                        Total Successful Revenue
                    </p>
                    <h2 className="mt-2 text-2xl font-bold">
                        ৳{totalRevenue.toLocaleString("en-BD")}
                    </h2>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-semibold">Payment History</h2>

                <select
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    className="rounded-md border bg-background px-3 py-2"
                >
                    <option value="all">All Statuses</option>
                    <option value="PENDING">Pending</option>
                    <option value="VALID">Successful</option>
                    <option value="FAILED">Failed</option>
                    <option value="CANCELLED">Cancelled</option>
                </select>
            </div>

            <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                    <thead className="bg-muted">
                        <tr>
                            <th className="p-3 text-left">Transaction ID</th>
                            <th className="p-3 text-left">Buyer</th>
                            <th className="p-3 text-left">Operator</th>
                            <th className="p-3 text-left">Crop</th>
                            <th className="p-3 text-left">Amount</th>
                            <th className="p-3 text-left">Method</th>
                            <th className="p-3 text-left">Status</th>
                            <th className="p-3 text-left">Date</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredPayments.map((payment) => (
                            <tr key={payment._id} className="border-t">
                                <td className="p-3 font-medium">{payment.tranId}</td>
                                <td className="p-3">{payment.buyerEmail}</td>
                                <td className="p-3">{payment.operatorEmail}</td>
                                <td className="p-3">{payment.cropName}</td>
                                <td className="p-3">
                                    {payment.currency} {payment.amount.toLocaleString("en-BD")}
                                </td>
                                <td className="p-3">Stripe</td>
                                <td className="p-3 font-medium">{payment.status}</td>
                                <td className="p-3">
                                    {new Date(payment.createdAt).toLocaleDateString("en-BD")}
                                </td>
                            </tr>
                        ))}

                        {filteredPayments.length === 0 && (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="p-6 text-center text-muted-foreground"
                                >
                                    No transactions found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
