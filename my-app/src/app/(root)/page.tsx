
import Link from "next/link";
import {
    ArrowRight,
    Leaf,
    ShoppingBasket,
    Truck,
    Sprout,
} from "lucide-react";

import BatchCard, {
    type Batch,
} from "@/components/shared/BatchCard";

import { connection } from "next/server";

import AboutUs from "@/components/shared/AboutUs";
// async function getLatestBatches(): Promise<Batch[]> {
//     try {
//         const apiUrl = process.env.NEXT_PUBLIC_API_URL;

//         if (!apiUrl) {
//             console.error("NEXT_PUBLIC_API_URL is not configured");
//             return [];
//         }

//         const response = await fetch(
//             `${apiUrl}/api/v1/batches`,
//             {
//                 cache: "no-store",
//             }
//         );

//         if (!response.ok) {
//             throw new Error("Failed to fetch batches");
//         }

//         const result = await response.json();

//         if (!result.success || !Array.isArray(result.data)) {
//             return [];
//         }

//         return result.data
//             .filter(
//                 (batch: Batch) => batch.status === "open"
//             )
//             .sort(
//                 (a: Batch, b: Batch) =>
//                     new Date(b.createdAt).getTime() -
//                     new Date(a.createdAt).getTime()
//             )
//             .slice(0, 6);
//     } catch (error) {
//         console.error("Home page batch fetching error:", error);
//         return [];
//     }
// }

// Allow dynamic rendering because this page fetches live batch data.



async function getLatestBatches(): Promise<Batch[]> {
    try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;

        if (!apiUrl) {
            console.error("NEXT_PUBLIC_API_URL is not configured");
            return [];
        }

        const endpoint = `${apiUrl.replace(/\/+$/, "")}/api/v1/batches`;

        console.log("Fetching batches from:", endpoint);

        const response = await fetch(endpoint, {
            cache: "no-store",
        });

        console.log("API response status:", response.status);
        console.log("API response OK:", response.ok);

        const responseText = await response.text();

        if (!response.ok) {
            console.error("Backend error response:", responseText);
            throw new Error(
                `Failed to fetch batches: ${response.status} ${response.statusText}`
            );
        }

        const result = JSON.parse(responseText);

        console.log("Batches API response:", result);

        if (!result.success || !Array.isArray(result.data)) {
            console.error("Unexpected API response structure:", result);
            return [];
        }

        return result.data
            .filter((batch: Batch) => batch.status === "open")
            .sort(
                (a: Batch, b: Batch) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime()
            )
            .slice(0, 6);

    } catch (error) {
        console.error("Home page batch fetching error:", error);
        return [];
    }
}


export const instant = false;

export default async function HomePage() {
    await connection();

    const batches = await getLatestBatches();

    return (
        <main className="min-h-screen bg-white">

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-linear-to-br from-green-950 via-green-900 to-green-800">
                <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-green-700/30 blur-3xl" />
                <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-green-500/20 blur-3xl" />

                <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">

                    <div>
                        <span className="inline-flex items-center gap-2 rounded-full border border-green-400/30 bg-green-800/60 px-4 py-2 text-sm font-medium text-green-200">
                            <Leaf size={16} />
                            Farm to Home Marketplace
                        </span>

                        <h1 className="mt-6 text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
                            Fresh From
                            <span className="block text-green-300">
                                Farms to Your Home
                            </span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-8 text-green-100/80 sm:text-lg">
                            Discover fresh agricultural produce directly
                            from local farmers. Explore harvest batches,
                            check availability and order with confidence.
                        </p>

                        <div className="mt-9 flex flex-wrap gap-4">
                            <Link
                                href="/batches"
                                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-bold text-green-900 transition hover:bg-green-100"
                            >
                                Explore Batches
                                <ArrowRight size={18} />
                            </Link>

                            <Link
                                href="/about"
                                className="rounded-lg border border-white/40 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
                            >
                                Learn More
                            </Link>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex min-h-48 flex-col justify-between rounded-2xl border border-white/10 bg-white/10 p-6 backdrop-blur-sm">
                            <Sprout size={35} className="text-green-300" />
                            <div>
                                <h3 className="text-xl font-bold text-white">
                                    Fresh Produce
                                </h3>
                                <p className="mt-2 text-sm text-green-100/70">
                                    Quality agricultural products.
                                </p>
                            </div>
                        </div>

                        <div className="mt-10 flex min-h-48 flex-col justify-between rounded-2xl border border-white/10 bg-white/10 p-6 backdrop-blur-sm">
                            <ShoppingBasket
                                size={35}
                                className="text-green-300"
                            />
                            <div>
                                <h3 className="text-xl font-bold text-white">
                                    Easy Ordering
                                </h3>
                                <p className="mt-2 text-sm text-green-100/70">
                                    Convenient pre-order experience.
                                </p>
                            </div>
                        </div>

                        <div className="col-span-2 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/10 p-6 backdrop-blur-sm">
                            <div className="rounded-xl bg-green-700 p-3">
                                <Truck size={30} className="text-white" />
                            </div>
                            <div>
                                <h3 className="font-bold text-white">
                                    Direct Farm Connection
                                </h3>
                                <p className="mt-1 text-sm text-green-100/70">
                                    Connect with local agricultural operators.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Latest Harvest Batches */}
            <section className="mx-auto max-w-7xl px-6 py-16 md:py-20">

                <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <span className="text-sm font-bold uppercase tracking-widest text-green-700">
                            Fresh from the farms
                        </span>

                        <h2 className="mt-2 text-3xl font-extrabold text-gray-900 md:text-4xl">
                            Latest Harvest Batches
                        </h2>

                        <p className="mt-3 max-w-xl text-gray-500">
                            Explore the latest available harvest batches
                            directly from local agricultural operators.
                        </p>
                    </div>

                    <Link
                        href="/batches"
                        className="inline-flex items-center gap-2 text-sm font-bold text-green-700 transition hover:text-green-900"
                    >
                        View All Batches
                        <ArrowRight size={18} />
                    </Link>
                </div>

                {batches.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {batches.map((batch) => (
                            <BatchCard
                                key={batch._id}
                                batch={batch}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-16 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                            <Leaf
                                size={30}
                                className="text-green-700"
                            />
                        </div>

                        <h3 className="mt-5 text-xl font-bold text-gray-800">
                            No Harvest Batches Available
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                            There are currently no open harvest batches.
                            Please check again later for fresh produce.
                        </p>

                        <Link
                            href="/batches"
                            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
                        >
                            Explore Batches
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                )}
            </section>

            <AboutUs />

            {/* How It Works */}
            <section
                id="how-it-works"
                className="bg-green-50 py-16">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="text-center">
                        <span className="text-sm font-bold uppercase tracking-widest text-green-700">
                            Simple and convenient
                        </span>

                        <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
                            How KrishiHaat Works
                        </h2>
                    </div>

                    <div className="mt-12 grid gap-8 md:grid-cols-3">
                        {[
                            {
                                number: "01",
                                title: "Explore Harvests",
                                description:
                                    "Browse fresh harvest batches available from local operators.",
                            },
                            {
                                number: "02",
                                title: "Choose Your Batch",
                                description:
                                    "Check product details, quantity, pricing and delivery information.",
                            },
                            {
                                number: "03",
                                title: "Place Your Order",
                                description:
                                    "Select your required quantity and complete the pre-order process.",
                            },
                        ].map((step) => (
                            <div
                                key={step.number}
                                className="rounded-2xl border border-green-100 bg-white p-7 shadow-sm"
                            >
                                <span className="text-3xl font-extrabold text-green-700">
                                    {step.number}
                                </span>

                                <h3 className="mt-5 text-xl font-bold text-gray-900">
                                    {step.title}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-gray-500">
                                    {step.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Call to Action */}
            <section className="bg-white px-6 py-16">
                <div className="mx-auto max-w-5xl rounded-3xl bg-green-900 px-6 py-12 text-center sm:px-12">
                    <h2 className="text-3xl font-extrabold text-white">
                        Discover Fresh Harvests Today
                    </h2>

                    <p className="mx-auto mt-4 max-w-xl leading-7 text-green-100/80">
                        Find available agricultural products and connect
                        directly with local farms through KrishiHaat.
                    </p>

                    <Link
                        href="/batches"
                        className="mt-7 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-bold text-green-900 hover:bg-green-100"
                    >
                        Browse All Batches
                        <ArrowRight size={18} />
                    </Link>
                </div>
            </section>
        </main>
    );
}
