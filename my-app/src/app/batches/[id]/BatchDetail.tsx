
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { toast } from "react-hot-toast";
import { useState } from "react"

import {
    ArrowLeft,
    CalendarDays,
    MapPin,
    Package,
    ShoppingBasket,
    UserRound,
    Store,
    Tag,
    Loader2,
    X
} from "lucide-react";

import type { Batch } from "@/components/shared/BatchCard";

interface BatchDetailProps {
    batch: Batch;
}

export default function BatchDetail({ batch }: BatchDetailProps) {
    const router = useRouter();
    const { data: session, isPending } = useSession();

    const userRole = session?.user?.role;

    const isBuyer = userRole === "user";

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [quantityKg, setQuantityKg] = useState("");
    const [buyerPhone, setBuyerPhone] = useState("");
    const [deliveryDistrict, setDeliveryDistrict] = useState("");
    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const quantity = Number(quantityKg);

    const isValidQuantity =
        quantityKg.trim() !== "" &&
        Number.isInteger(quantity) &&
        quantity >= batch.minOrderKg &&
        quantity <= batch.availableKg;

    const totalAmount = isValidQuantity
        ? quantity * batch.pricePerKg + batch.deliveryCharge
        : 0;




    const harvestDate = new Date(batch.harvestDate);

    const formattedHarvestDate = harvestDate.toLocaleDateString(
        "en-BD",
        {
            day: "numeric",
            month: "long",
            year: "numeric",
        }
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const harvestDay = new Date(batch.harvestDate);
    harvestDay.setHours(0, 0, 0, 0);

    const isSoldOut = batch.availableKg <= 0;
    const isHarvestPassed = harvestDay <= today;
    const isOpen = batch.status === "open";

    const canPreOrder =
        isOpen &&
        !isSoldOut &&
        !isHarvestPassed;

    const soldKg = Math.max(
        0,
        batch.totalKg - batch.availableKg
    );

    const progressPercentage =
        batch.totalKg > 0
            ? Math.min(
                100,
                Math.max(0, (soldKg / batch.totalKg) * 100)
            )
            : 0;

    const getDisabledReason = () => {
        if (isSoldOut) return "This batch is sold out.";

        if (!isOpen) return "This batch is no longer open.";

        if (isHarvestPassed) {
            return "The harvest date has passed.";
        }

        return "";
    };

    const handlePreOrder = () => {
        if (!session?.user) {
            const callbackURL = `/batches/${batch._id}?action=preorder`;

            router.push(
                `/login?callbackURL=${encodeURIComponent(callbackURL)}`
            );
            return;
        }

        if (!isBuyer) {
            toast.error("Only buyers can place pre-orders.");
            return;
        }

        if (!canPreOrder) {
            toast.error(getDisabledReason());
            return;
        }

        setIsModalOpen(true);
    };

    const handleSubmitOrder = async (
    e: React.FormEvent<HTMLFormElement>
) => {
    e.preventDefault();

    if (!isValidQuantity) {
        toast.error("Please enter a valid quantity.");
        return;
    }

    try {
        setIsSubmitting(true);

        // 1. Create order
        const orderResponse = await fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                batchId: batch._id,
                buyerPhone,
                deliveryDistrict,
                deliveryAddress,
                quantityKg: quantity,
            }),
        });

        const orderResult = await orderResponse.json();

        if (!orderResponse.ok || !orderResult.success) {
            throw new Error(orderResult.message || "Order creation failed.");
        }

        const orderId = orderResult.data._id;

        // 2. Start Stripe Checkout
        const paymentResponse = await fetch("/api/payments/checkout", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ orderId }),
        });

        const paymentResult = await paymentResponse.json();

        if (!paymentResponse.ok || !paymentResult.success) {
            throw new Error(paymentResult.message || "Payment initialization failed.");
        }

        // 3. Redirect to Stripe
        window.location.href = paymentResult.data.checkoutUrl;

    } catch (error) {
        toast.error(
            error instanceof Error ? error.message : "Something went wrong."
        );
        setIsSubmitting(false);
    }
};

    const roleBlocked = !!session?.user && !isBuyer;

    return (
        <main className="min-h-screen bg-gray-50">

            {/* Back Navigation */}
            <div className="mx-auto max-w-7xl px-6 pt-8">
                <Link
                    href="/batches"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-green-800 transition hover:text-green-600"
                >
                    <ArrowLeft size={17} />
                    Back to Harvest Batches
                </Link>
            </div>

            <section className="mx-auto max-w-7xl px-6 py-8">
                <div className="grid gap-10 lg:grid-cols-2">

                    {/* Batch Image */}
                    <div className="space-y-4">
                        <div className="relative h-80 overflow-hidden rounded-2xl bg-green-50 shadow-sm sm:h-105">
                            {batch.image ? (
                                <Image
                                    src={batch.image}
                                    alt={batch.cropName}
                                    fill
                                    priority
                                    sizes="(max-width: 1024px) 100vw, 50vw"
                                    unoptimized
                                    className="object-cover"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center">
                                    <Package
                                        size={65}
                                        className="text-green-700"
                                    />
                                </div>
                            )}

                            <div className="absolute left-4 top-4 flex gap-2">
                                <span className="rounded-full bg-white px-4 py-2 text-xs font-bold text-green-800 shadow">
                                    {batch.category}
                                </span>

                                <span className="rounded-full bg-green-700 px-4 py-2 text-xs font-bold uppercase text-white shadow">
                                    {batch.status}
                                </span>
                            </div>

                            {isSoldOut && (
                                <span className="absolute bottom-4 left-4 rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white">
                                    Sold Out
                                </span>
                            )}
                        </div>

                        {/* Availability */}
                        <div className="rounded-xl border border-gray-200 bg-white p-5">
                            <div className="flex items-center justify-between gap-3">
                                <h3 className="font-bold text-gray-900">
                                    Batch Availability
                                </h3>

                                <span className="text-sm font-semibold text-green-800">
                                    {batch.availableKg} kg available
                                </span>
                            </div>

                            <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-100">
                                <div
                                    className="h-full rounded-full bg-green-600 transition-all"
                                    style={{
                                        width: `${progressPercentage}%`,
                                    }}
                                />
                            </div>

                            <div className="mt-3 flex justify-between text-xs text-gray-500">
                                <span>Ordered: {soldKg} kg</span>
                                <span>Total: {batch.totalKg} kg</span>
                            </div>
                        </div>
                    </div>

                    {/* Batch Information */}
                    <div className="space-y-6">
                        <div>
                            <p className="font-semibold text-green-700">
                                {batch.cropName}
                            </p>

                            <h1 className="mt-2 text-3xl font-extrabold leading-tight text-gray-900 sm:text-4xl">
                                {batch.title}
                            </h1>

                            <p className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                                <MapPin size={17} className="text-green-700" />
                                {batch.district}, Bangladesh
                            </p>
                        </div>

                        {/* Price */}
                        <div className="rounded-xl border border-green-100 bg-green-50 p-5">
                            <p className="text-sm text-gray-600">
                                Price per kilogram
                            </p>

                            <div className="mt-1 flex items-baseline gap-2">
                                <span className="text-3xl font-extrabold text-green-800">
                                    ৳{batch.pricePerKg.toLocaleString("en-BD")}
                                </span>

                                <span className="text-sm text-gray-500">
                                    / kg
                                </span>
                            </div>

                            <p className="mt-3 text-sm text-gray-600">
                                Delivery charge: ৳
                                {batch.deliveryCharge.toLocaleString("en-BD")}
                            </p>
                        </div>

                        {/* Batch Details */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="rounded-xl border bg-white p-4">
                                <CalendarDays size={21} className="text-green-700" />

                                <p className="mt-3 text-xs text-gray-500">
                                    Harvest Date
                                </p>

                                <p className="mt-1 text-sm font-bold text-gray-900">
                                    {formattedHarvestDate}
                                </p>
                            </div>

                            <div className="rounded-xl border bg-white p-4">
                                <Package size={21} className="text-green-700" />

                                <p className="mt-3 text-xs text-gray-500">
                                    Minimum Order
                                </p>

                                <p className="mt-1 text-sm font-bold text-gray-900">
                                    {batch.minOrderKg} kg
                                </p>
                            </div>

                            <div className="rounded-xl border bg-white p-4">
                                <Store size={21} className="text-green-700" />

                                <p className="mt-3 text-xs text-gray-500">
                                    Farm Name
                                </p>

                                <p className="mt-1 text-sm font-bold text-gray-900">
                                    {batch.farmName}
                                </p>
                            </div>

                            <div className="rounded-xl border bg-white p-4">
                                <Tag size={21} className="text-green-700" />

                                <p className="mt-3 text-xs text-gray-500">
                                    Crop Category
                                </p>

                                <p className="mt-1 text-sm font-bold text-gray-900">
                                    {batch.category}
                                </p>
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">
                                About This Harvest
                            </h2>

                            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
                                {batch.description}
                            </p>
                        </div>

                        {/* Pre-order Button */}
                        <div className="rounded-xl border border-gray-200 bg-white p-5">
                            <button
                                type="button"
                                onClick={handlePreOrder}
                                disabled={
                                    isPending ||
                                    !canPreOrder ||
                                    roleBlocked
                                }
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3.5 font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600"
                            >
                                {isPending ? (
                                    <Loader2 size={19} className="animate-spin" />
                                ) : (
                                    <ShoppingBasket size={19} />
                                )}

                                Pre-order Now
                            </button>

                            {roleBlocked && (
                                <p className="mt-3 text-center text-sm text-gray-500">
                                    Only buyers can place orders.
                                </p>
                            )}

                            {!canPreOrder && (
                                <p className="mt-3 text-center text-sm text-red-600">
                                    {getDisabledReason()}
                                </p>
                            )}

                            {!session?.user && !isPending && canPreOrder && (
                                <p className="mt-3 text-center text-xs text-gray-500">
                                    Please log in as a buyer to place your pre-order.
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Operator Information */}
                <div className="mt-12 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    <h2 className="text-xl font-bold text-gray-900">
                        Operator Information
                    </h2>

                    <div className="mt-6 grid gap-6 sm:grid-cols-3">
                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-green-50 p-3">
                                <UserRound size={22} className="text-green-700" />
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">
                                    Operator Name
                                </p>

                                <p className="mt-1 font-semibold text-gray-900">
                                    {batch.operatorName}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-green-50 p-3">
                                <Store size={22} className="text-green-700" />
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">
                                    Farm Name
                                </p>

                                <p className="mt-1 font-semibold text-gray-900">
                                    {batch.farmName}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="rounded-full bg-green-50 p-3">
                                <MapPin size={22} className="text-green-700" />
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">
                                    District
                                </p>

                                <p className="mt-1 font-semibold text-gray-900">
                                    {batch.district}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">
                                    Place Your Pre-Order
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    {batch.title}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                                aria-label="Close modal"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitOrder} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-semibold">
                                    Full Name
                                </label>
                                <input
                                    value={session?.user?.name ?? ""}
                                    readOnly
                                    className="w-full rounded-lg border bg-gray-100 px-4 py-3 text-gray-600"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-semibold">
                                    Email
                                </label>
                                <input
                                    value={session?.user?.email ?? ""}
                                    readOnly
                                    className="w-full rounded-lg border bg-gray-100 px-4 py-3 text-gray-600"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-semibold">
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    value={buyerPhone}
                                    onChange={(e) => setBuyerPhone(e.target.value)}
                                    placeholder="Enter phone number"
                                    required
                                    className="w-full rounded-lg border px-4 py-3 outline-none focus:border-green-600"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-semibold">
                                    Delivery District
                                </label>
                                <input
                                    value={deliveryDistrict}
                                    onChange={(e) => setDeliveryDistrict(e.target.value)}
                                    placeholder="Enter delivery district"
                                    required
                                    className="w-full rounded-lg border px-4 py-3 outline-none focus:border-green-600"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-semibold">
                                    Delivery Address
                                </label>
                                <textarea
                                    value={deliveryAddress}
                                    onChange={(e) => setDeliveryAddress(e.target.value)}
                                    placeholder="Enter your full delivery address"
                                    required
                                    rows={3}
                                    className="w-full rounded-lg border px-4 py-3 outline-none focus:border-green-600"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-semibold">
                                    Quantity (kg)
                                </label>
                                <input
                                    type="number"
                                    min={batch.minOrderKg}
                                    max={batch.availableKg}
                                    step={1}
                                    value={quantityKg}
                                    onChange={(e) => setQuantityKg(e.target.value)}
                                    placeholder={`Minimum ${batch.minOrderKg} kg`}
                                    required
                                    className="w-full rounded-lg border px-4 py-3 outline-none focus:border-green-600"
                                />

                                <p className="mt-1 text-xs text-gray-500">
                                    Minimum: {batch.minOrderKg} kg ·
                                    Available: {batch.availableKg} kg
                                </p>

                                {quantityKg && !isValidQuantity && (
                                    <p className="mt-1 text-sm text-red-600">
                                        Enter a whole number between {batch.minOrderKg}
                                        and {batch.availableKg} kg.
                                    </p>
                                )}
                            </div>

                            {/* Price Summary */}
                            <div className="rounded-xl bg-green-50 p-4">
                                <h3 className="mb-3 font-bold text-green-900">
                                    Price Summary
                                </h3>

                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span>Quantity × Price/kg</span>
                                        <span>
                                            ৳{isValidQuantity
                                                ? (quantity * batch.pricePerKg).toLocaleString("en-BD")
                                                : "0"}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span>Delivery Charge</span>
                                        <span>
                                            ৳{batch.deliveryCharge.toLocaleString("en-BD")}
                                        </span>
                                    </div>

                                    <div className="border-t border-green-200 pt-3">
                                        <div className="flex justify-between text-lg font-bold text-green-800">
                                            <span>Total Amount</span>
                                            <span>
                                                ৳{totalAmount.toLocaleString("en-BD")}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full rounded-lg bg-green-700 px-5 py-3 font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                            >
                                {isSubmitting ? "Processing..." : "Confirm Order & Pay"}
                            </button>
                        </form>
                    </div>
                </div>
            )}




        </main>
    );
}
