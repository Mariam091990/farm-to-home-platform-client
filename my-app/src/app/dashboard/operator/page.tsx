
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import {
    BadgeCheck,
    Clock3,
    PackagePlus,
    Package,
    UserRound,
    ArrowRight,
    ShieldCheck,
    Sprout,
} from "lucide-react";

export const instant = false;

export default async function OperatorDashboardPage() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        redirect("/login");
    }

    if (session.user.role !== "operator") {
        redirect("/dashboard");
    }

    const isVerified = session.user.isVerified === true;



    return (
        <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">

                {/* Dashboard heading */}
                <div className="mb-8">
                    <p className="mb-2 flex items-center gap-2 text-sm font-medium text-green-700">
                        <Sprout size={18} />
                        KrishiHaat / Operator Portal
                    </p>

                    <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                        Welcome, {session.user.name}!
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Manage your farm, harvest batches and customer orders.
                    </p>
                </div>

                {/* Verification status */}
                {isVerified ? (
                    <section className="mb-8 rounded-xl border border-green-200 bg-green-50 p-5 sm:p-7">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3">
                                <div className="rounded-full bg-green-100 p-3 text-green-700">
                                    <BadgeCheck size={28} />
                                </div>

                                <div>
                                    <div className="mb-1 flex flex-wrap items-center gap-2">
                                        <h2 className="text-lg font-bold text-green-900">
                                            Your Operator Account Is Verified!
                                        </h2>

                                        <span className="rounded-full bg-green-200 px-3 py-1 text-xs font-semibold text-green-800">
                                            Verified
                                        </span>
                                    </div>

                                    <p className="max-w-2xl text-sm leading-6 text-green-800">
                                        Congratulations! Your account has been
                                        approved by the KrishiHaat administration.
                                        You can now create harvest batches and
                                        manage your agricultural products.
                                    </p>
                                </div>
                            </div>

                            <ShieldCheck
                                size={42}
                                className="hidden shrink-0 text-green-600 sm:block"
                            />
                        </div>
                    </section>
                ) : (
                    <section className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-5 sm:p-7">
                        <div className="flex items-start gap-3">
                            <div className="rounded-full bg-amber-100 p-3 text-amber-700">
                                <Clock3 size={26} />
                            </div>

                            <div>
                                <div className="mb-1 flex flex-wrap items-center gap-2">
                                    <h2 className="text-lg font-bold text-amber-900">
                                        Your Account Is Awaiting Verification
                                    </h2>

                                    <span className="rounded-full bg-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">
                                        Pending
                                    </span>
                                </div>

                                <p className="max-w-2xl text-sm leading-6 text-amber-800">
                                    Your operator registration has been received.
                                    An administrator will review your account.
                                    You can access your dashboard and profile,
                                    but creating harvest batches is unavailable
                                    until your account is verified.
                                </p>

                                <p className="mt-3 text-sm font-semibold text-amber-900">
                                    Please check back after admin approval.
                                </p>
                            </div>
                        </div>
                    </section>
                )}

                {/* Dashboard cards */}
                <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-green-50 text-green-700">
                            <Package size={22} />
                        </div>

                        <h3 className="font-semibold text-gray-900">
                            My Batches
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            View and manage your harvest batches.
                        </p>

                        <Link
                            href="/dashboard/operator/my-batches"
                            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-800"
                        >
                            View My Batches
                            <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                            <UserRound size={22} />
                        </div>

                        <h3 className="font-semibold text-gray-900">
                            My Profile
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            View and manage your operator information.
                        </p>

                        <Link
                            href="/dashboard/operator/profile"
                            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
                        >
                            View Profile
                            <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-purple-50 text-purple-700">
                            <PackagePlus size={22} />
                        </div>

                        <h3 className="font-semibold text-gray-900">
                            Add New Batch
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            {isVerified
                                ? "List your fresh harvest for customers."
                                : "Available after administrator verification."}
                        </p>

                        {isVerified ? (
                            <Link
                                href="/dashboard/operator/add-batch"
                                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-purple-700 hover:text-purple-800"
                            >
                                Create a Batch
                                <ArrowRight size={16} />
                            </Link>
                        ) : (
                            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gray-400">
                                <ShieldCheck size={16} />
                                Verification Required
                            </span>
                        )}
                    </div>
                </div>

                {/* Additional information */}
                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <h2 className="mb-4 font-bold text-gray-900">
                        Operator Account Information
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <p className="text-xs font-medium text-gray-500">
                                Operator Name
                            </p>
                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                {session.user.name}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium text-gray-500">
                                Email Address
                            </p>
                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                {session.user.email}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium text-gray-500">
                                Farm / Group Name
                            </p>
                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                {session.user.farmName || "Not provided"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium text-gray-500">
                                Verification Status
                            </p>
                            <p className={`mt-1 text-sm font-semibold ${isVerified ? "text-green-700" : "text-amber-700"
                                }`}>
                                {isVerified ? "Verified" : "Pending Verification"}
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}
