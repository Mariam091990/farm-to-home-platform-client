
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    CalendarDays,
    MapPin,
    Package,
    ShoppingBasket,
    Loader2,
    Leaf,
    Search,
    SlidersHorizontal,
    X,
    Home,
    ArrowUpDown,
} from "lucide-react";
import { toast } from "react-hot-toast";

import { useSession } from "@/lib/auth-client";
import type { Batch } from "@/components/shared/BatchCard";

type StockFilter = "all" | "in-stock" | "sold-out";

type SortOption =
    | "newest"
    | "oldest"
    | "price-low"
    | "price-high"
    | "harvest-soon"
    | "harvest-late"
    | "quantity-high";

export default function BatchesPage() {
    const router = useRouter();
    const { data: session, isPending } = useSession();

    const [batches, setBatches] = useState<Batch[]>([]);
    const [loading, setLoading] = useState(true);

    // Filter states
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [selectedDistrict, setSelectedDistrict] = useState("all");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [harvestFrom, setHarvestFrom] = useState("");
    const [harvestTo, setHarvestTo] = useState("");
    const [stockFilter, setStockFilter] = useState<StockFilter>("all");
    const [sortBy, setSortBy] = useState<SortOption>("newest");

    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        let cancelled = false;

        const fetchBatches = async () => {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL;

                if (!apiUrl) {
                    throw new Error("API URL is not configured");
                }

                const response = await fetch(
                    `${apiUrl}/api/v1/batches`,
                    { cache: "no-store" }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to load batches"
                    );
                }

                if (!cancelled) {
                    const openBatches = (result.data as Batch[])
                        .filter((batch) => batch.status === "open")
                        .sort(
                            (a, b) =>
                                new Date(b.createdAt).getTime() -
                                new Date(a.createdAt).getTime()
                        );

                    setBatches(openBatches);
                }
            } catch (error) {
                if (!cancelled) {
                    toast.error(
                        error instanceof Error
                            ? error.message
                            : "Unable to load harvest batches"
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void fetchBatches();

        return () => {
            cancelled = true;
        };
    }, []);

    const categories = useMemo(
        () =>
            [...new Set(batches.map((batch) => batch.category))]
                .filter(Boolean)
                .sort(),
        [batches]
    );

    const districts = useMemo(
        () =>
            [...new Set(batches.map((batch) => batch.district))]
                .filter(Boolean)
                .sort(),
        [batches]
    );

    const filteredBatches = useMemo(() => {
        let result = batches.filter((batch) => {
            const search = searchTerm.trim().toLowerCase();

            const matchesSearch =
                !search ||
                [
                    batch.title,
                    batch.cropName,
                    batch.description,
                    batch.farmName,
                    batch.district,
                    batch.category,
                ].some((value) =>
                    value?.toLowerCase().includes(search)
                );

            const matchesCategory =
                selectedCategory === "all" ||
                batch.category === selectedCategory;

            const matchesDistrict =
                selectedDistrict === "all" ||
                batch.district === selectedDistrict;

            const matchesMinPrice =
                minPrice === "" ||
                batch.pricePerKg >= Number(minPrice);

            const matchesMaxPrice =
                maxPrice === "" ||
                batch.pricePerKg <= Number(maxPrice);

            const harvestDate = new Date(batch.harvestDate);
            const dateValue = Number.isNaN(harvestDate.getTime())
                ? ""
                : harvestDate.toISOString().slice(0, 10);

            const matchesHarvestFrom =
                !harvestFrom || dateValue >= harvestFrom;

            const matchesHarvestTo =
                !harvestTo || dateValue <= harvestTo;

            const matchesStock =
                stockFilter === "all" ||
                (stockFilter === "in-stock" &&
                    batch.availableKg > 0) ||
                (stockFilter === "sold-out" &&
                    batch.availableKg <= 0);

            return (
                matchesSearch &&
                matchesCategory &&
                matchesDistrict &&
                matchesMinPrice &&
                matchesMaxPrice &&
                matchesHarvestFrom &&
                matchesHarvestTo &&
                matchesStock
            );
        });

        result = [...result].sort((a, b) => {
            switch (sortBy) {
                case "oldest":
                    return (
                        new Date(a.createdAt).getTime() -
                        new Date(b.createdAt).getTime()
                    );

                case "price-low":
                    return a.pricePerKg - b.pricePerKg;

                case "price-high":
                    return b.pricePerKg - a.pricePerKg;

                case "harvest-soon":
                    return (
                        new Date(a.harvestDate).getTime() -
                        new Date(b.harvestDate).getTime()
                    );

                case "harvest-late":
                    return (
                        new Date(b.harvestDate).getTime() -
                        new Date(a.harvestDate).getTime()
                    );

                case "quantity-high":
                    return b.availableKg - a.availableKg;

                case "newest":
                default:
                    return (
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                    );
            }
        });

        return result;
    }, [
        batches,
        searchTerm,
        selectedCategory,
        selectedDistrict,
        minPrice,
        maxPrice,
        harvestFrom,
        harvestTo,
        stockFilter,
        sortBy,
    ]);

    const resetFilters = () => {
        setSearchTerm("");
        setSelectedCategory("all");
        setSelectedDistrict("all");
        setMinPrice("");
        setMaxPrice("");
        setHarvestFrom("");
        setHarvestTo("");
        setStockFilter("all");
        setSortBy("newest");
    };

    const hasActiveFilters =
        searchTerm !== "" ||
        selectedCategory !== "all" ||
        selectedDistrict !== "all" ||
        minPrice !== "" ||
        maxPrice !== "" ||
        harvestFrom !== "" ||
        harvestTo !== "" ||
        stockFilter !== "all" ||
        sortBy !== "newest";

    const handlePreOrder = (batch: Batch) => {
        const detailsUrl = `/batches/${batch._id}?action=preorder`;

        if (!session?.user) {
            router.push(
                `/login?callbackURL=${encodeURIComponent(detailsUrl)}`
            );
            return;
        }

        if (session.user.role !== "user") {
            toast.error("Only buyers can place pre-orders.");
            return;
        }

        router.push(detailsUrl);
    };

    const isPreOrderAvailable = (batch: Batch) => {
        const harvestDate = new Date(batch.harvestDate);
        const today = new Date();

        today.setHours(0, 0, 0, 0);
        harvestDate.setHours(0, 0, 0, 0);

        return (
            batch.status === "open" &&
            batch.availableKg > 0 &&
            harvestDate > today
        );
    };

    const getDisabledReason = (batch: Batch) => {
        if (batch.availableKg <= 0) {
            return "Sold out";
        }

        if (
            new Date(batch.harvestDate).setHours(0, 0, 0, 0) <=
            new Date().setHours(0, 0, 0, 0)
        ) {
            return "Harvest date passed";
        }

        return "Pre-order unavailable";
    };

    const isBuyer = session?.user?.role === "user";

    return (
        <main className="min-h-screen bg-gray-50">
            {/* Page Header */}
            <section className="bg-green-900 px-6 py-12">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-8">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-lg border border-green-300/40 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                        >
                            <Home size={17} />
                            Back to Home
                        </Link>
                    </div>

                    <p className="text-sm font-semibold uppercase tracking-widest text-green-300">
                        Fresh from local farms
                    </p>

                    <h1 className="mt-3 text-3xl font-extrabold text-white md:text-4xl">
                        Harvest Batches
                    </h1>

                    <p className="mt-4 max-w-2xl leading-7 text-green-100/80">
                        Explore available harvest batches directly from
                        agricultural operators. Find fresh produce and
                        pre-order according to your needs.
                    </p>
                </div>
            </section>

            {/* Batches and Filters */}
            <section className="mx-auto max-w-7xl px-6 py-12">
                {/* Search and Filter Controls */}
                <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-col gap-4 lg:flex-row">
                        {/* Search */}
                        <div className="relative flex-1">
                            <Search
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="search"
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(event.target.value)
                                }
                                placeholder="Search crops, batches, farms or locations..."
                                className="w-full rounded-xl border border-gray-300 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
                            />
                        </div>

                        {/* Sort */}
                        <div className="relative lg:w-64">
                            <ArrowUpDown
                                size={17}
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                            />

                            <select
                                value={sortBy}
                                onChange={(event) =>
                                    setSortBy(event.target.value as SortOption)
                                }
                                className="w-full appearance-none rounded-xl border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="price-low">
                                    Price: Low to High
                                </option>
                                <option value="price-high">
                                    Price: High to Low
                                </option>
                                <option value="harvest-soon">
                                    Earliest Harvest
                                </option>
                                <option value="harvest-late">
                                    Latest Harvest
                                </option>
                                <option value="quantity-high">
                                    Most Available Quantity
                                </option>
                            </select>
                        </div>

                        {/* Filter Toggle */}
                        <button
                            type="button"
                            onClick={() => setShowFilters(!showFilters)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-700 px-5 py-3 text-sm font-semibold text-green-800 transition hover:bg-green-50"
                        >
                            <SlidersHorizontal size={18} />
                            Filters
                            {hasActiveFilters && (
                                <span className="flex size-5 items-center justify-center rounded-full bg-green-700 text-xs text-white">
                                    !
                                </span>
                            )}
                        </button>
                    </div>

                    {/* Advanced Filters */}
                    {showFilters && (
                        <div className="mt-6 border-t border-gray-100 pt-6">
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {/* Category */}
                                <div>
                                    <label
                                        htmlFor="category"
                                        className="mb-2 block text-sm font-semibold text-gray-700"
                                    >
                                        Crop Category
                                    </label>

                                    <select
                                        id="category"
                                        value={selectedCategory}
                                        onChange={(event) =>
                                            setSelectedCategory(event.target.value)
                                        }
                                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-green-700"
                                    >
                                        <option value="all">
                                            All Categories
                                        </option>

                                        {categories.map((category) => (
                                            <option
                                                key={category}
                                                value={category}
                                            >
                                                {category}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* District */}
                                <div>
                                    <label
                                        htmlFor="district"
                                        className="mb-2 block text-sm font-semibold text-gray-700"
                                    >
                                        District / Location
                                    </label>

                                    <select
                                        id="district"
                                        value={selectedDistrict}
                                        onChange={(event) =>
                                            setSelectedDistrict(event.target.value)
                                        }
                                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-green-700"
                                    >
                                        <option value="all">
                                            All Districts
                                        </option>

                                        {districts.map((district) => (
                                            <option
                                                key={district}
                                                value={district}
                                            >
                                                {district}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Stock */}
                                <div>
                                    <label
                                        htmlFor="stock"
                                        className="mb-2 block text-sm font-semibold text-gray-700"
                                    >
                                        Stock Availability
                                    </label>

                                    <select
                                        id="stock"
                                        value={stockFilter}
                                        onChange={(event) =>
                                            setStockFilter(
                                                event.target.value as StockFilter
                                            )
                                        }
                                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-green-700"
                                    >
                                        <option value="all">All Batches</option>
                                        <option value="in-stock">In Stock</option>
                                        <option value="sold-out">Sold Out</option>
                                    </select>
                                </div>

                                {/* Minimum Price */}
                                <div>
                                    <label
                                        htmlFor="minPrice"
                                        className="mb-2 block text-sm font-semibold text-gray-700"
                                    >
                                        Minimum Price (৳/kg)
                                    </label>

                                    <input
                                        id="minPrice"
                                        type="number"
                                        min="0"
                                        value={minPrice}
                                        onChange={(event) =>
                                            setMinPrice(event.target.value)
                                        }
                                        placeholder="e.g. 20"
                                        className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-green-700"
                                    />
                                </div>

                                {/* Maximum Price */}
                                <div>
                                    <label
                                        htmlFor="maxPrice"
                                        className="mb-2 block text-sm font-semibold text-gray-700"
                                    >
                                        Maximum Price (৳/kg)
                                    </label>

                                    <input
                                        id="maxPrice"
                                        type="number"
                                        min="0"
                                        value={maxPrice}
                                        onChange={(event) =>
                                            setMaxPrice(event.target.value)
                                        }
                                        placeholder="e.g. 100"
                                        className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-green-700"
                                    />
                                </div>

                                {/* Harvest From */}
                                <div>
                                    <label
                                        htmlFor="harvestFrom"
                                        className="mb-2 block text-sm font-semibold text-gray-700"
                                    >
                                        Harvest Date From
                                    </label>

                                    <input
                                        id="harvestFrom"
                                        type="date"
                                        value={harvestFrom}
                                        max={harvestTo || undefined}
                                        onChange={(event) =>
                                            setHarvestFrom(event.target.value)
                                        }
                                        className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-green-700"
                                    />
                                </div>

                                {/* Harvest To */}
                                <div>
                                    <label
                                        htmlFor="harvestTo"
                                        className="mb-2 block text-sm font-semibold text-gray-700"
                                    >
                                        Harvest Date To
                                    </label>

                                    <input
                                        id="harvestTo"
                                        type="date"
                                        min={harvestFrom || undefined}
                                        value={harvestTo}
                                        onChange={(event) =>
                                            setHarvestTo(event.target.value)
                                        }
                                        className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-green-700"
                                    />
                                </div>
                            </div>

                            <div className="mt-5 flex justify-end">
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    disabled={!hasActiveFilters}
                                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <X size={16} />
                                    Reset All Filters
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Results Heading */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            Available Batches
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Showing {filteredBatches.length} of {batches.length} open harvest batches
                        </p>
                    </div>
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="flex min-h-100 items-center justify-center gap-3 text-gray-500">
                        <Loader2 className="animate-spin" size={24} />
                        Loading harvest batches...
                    </div>
                ) : filteredBatches.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                        <Leaf
                            size={42}
                            className="mx-auto text-green-700"
                        />

                        <h3 className="mt-4 text-xl font-bold text-gray-800">
                            No Matching Batches Found
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Try changing your search or filter criteria.
                        </p>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-5 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
                        >
                            Clear All Filters
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredBatches.map((batch) => {
                            const preorderAvailable =
                                isPreOrderAvailable(batch);

                            const harvestDate = new Date(
                                batch.harvestDate
                            ).toLocaleDateString("en-BD", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                            });

                            return (
                                <article
                                    key={batch._id}
                                    className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                                >
                                    {/* Image */}
                                    <div className="relative h-52 bg-green-50">
                                        {batch.image ? (
                                            <Image
                                                src={batch.image}
                                                alt={batch.cropName}
                                                fill
                                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                                unoptimized
                                                className="object-cover transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center">
                                                <Package
                                                    size={45}
                                                    className="text-green-700"
                                                />
                                            </div>
                                        )}

                                        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-green-800 shadow">
                                            {batch.category}
                                        </span>

                                        <span className="absolute right-3 top-3 rounded-full bg-green-700 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white shadow">
                                            Open
                                        </span>

                                        {batch.availableKg <= 0 && (
                                            <span className="absolute bottom-3 right-3 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">
                                                Sold Out
                                            </span>
                                        )}
                                    </div>

                                    {/* Card Content */}
                                    <div className="space-y-4 p-5">
                                        <div>
                                            <p className="text-sm font-semibold text-green-700">
                                                {batch.cropName}
                                            </p>

                                            <h3 className="mt-1 text-lg font-bold text-gray-900">
                                                {batch.title}
                                            </h3>

                                            <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
                                                {batch.description}
                                            </p>
                                        </div>

                                        <div className="space-y-2 text-sm text-gray-600">
                                            <p className="flex items-center gap-2">
                                                <MapPin
                                                    size={16}
                                                    className="text-green-700"
                                                />
                                                {batch.district}
                                            </p>

                                            <p className="flex items-center gap-2">
                                                <CalendarDays
                                                    size={16}
                                                    className="text-green-700"
                                                />
                                                Harvest: {harvestDate}
                                            </p>

                                            <p className="flex items-center gap-2">
                                                <Package
                                                    size={16}
                                                    className="text-green-700"
                                                />
                                                Available: {batch.availableKg} kg
                                            </p>
                                        </div>

                                        {/* Price */}
                                        <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                                            <div>
                                                <p className="text-xs text-gray-500">
                                                    Price per kg
                                                </p>

                                                <p className="text-xl font-bold text-green-800">
                                                    ৳{batch.pricePerKg.toLocaleString("en-BD")}
                                                </p>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-xs text-gray-500">
                                                    Minimum order
                                                </p>

                                                <p className="font-semibold text-gray-800">
                                                    {batch.minOrderKg} kg
                                                </p>
                                            </div>
                                        </div>

                                        <p className="text-xs text-gray-500">
                                            Farm: {batch.farmName}
                                        </p>

                                        {/* Action Buttons */}
                                        <div className="grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
                                            <Link
                                                href={`/batches/${batch._id}`}
                                                className="rounded-lg border border-green-700 px-3 py-3 text-center text-sm font-semibold text-green-800 transition hover:bg-green-50"
                                            >
                                                View Details
                                            </Link>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handlePreOrder(batch)
                                                }
                                                disabled={
                                                    isPending ||
                                                    !preorderAvailable ||
                                                    (!!session?.user && !isBuyer)
                                                }
                                                title={
                                                    !preorderAvailable
                                                        ? getDisabledReason(batch)
                                                        : session?.user && !isBuyer
                                                            ? "Only buyers can place orders"
                                                            : "Pre-order this batch"
                                                }
                                                className="inline-flex items-center justify-center gap-1 rounded-lg bg-green-700 px-3 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600"
                                            >
                                                <ShoppingBasket size={16} />
                                                Pre-order
                                            </button>
                                        </div>

                                        {session?.user && !isBuyer && (
                                            <p className="text-center text-xs text-gray-500">
                                                Only buyers can place orders.
                                            </p>
                                        )}

                                        {!preorderAvailable && (
                                            <p className="text-center text-xs text-red-600">
                                                {getDisabledReason(batch)}
                                            </p>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </main>
    );
}
