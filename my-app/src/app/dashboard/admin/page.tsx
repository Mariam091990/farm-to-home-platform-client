import Link from "next/link";
import {
    ArrowRight,
    Users,
    Package,
    CreditCard,
    Sprout,
    ShieldCheck,
    ChartNoAxesCombined,
    ClipboardList,
} from "lucide-react";

const managementActions = [
    {
        title: "Manage Users",
        description: "Review platform users and manage their access and roles.",
        href: "/dashboard/admin/users",
        icon: Users,
    },
    {
        title: "Manage Batches",
        description: "Monitor harvest batches and their availability across the platform.",
        href: "/dashboard/admin/all-batches",
        icon: Package,
    },
    {
        title: "Transactions",
        description: "Review Stripe transactions and monitor payment records.",
        href: "/dashboard/admin/transactions",
        icon: CreditCard,
    },
    {
        title: "Manage Crops",
        description: "Maintain crop information and available crop categories.",
        href: "/dashboard/admin/crops",
        icon: Sprout,
    },
];

export default function AdminDashboardPage() {
    return (
        <main className="space-y-8">
            <section className="rounded-2xl bg-slate-900 px-6 py-10 text-white md:px-10">
                <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-white/10 text-emerald-300">
                    <ShieldCheck size={27} />
                </div>
                <p className="mb-3 text-sm font-medium text-slate-300">
                    ADMINISTRATION PANEL
                </p>
                <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                    Platform Administration
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
                    Oversee platform activities, manage users and harvest batches, and
                    monitor transactions through your administrative workspace.
                </p>
            </section>

            <section>
                <div className="mb-5">
                    <h2 className="text-xl font-bold text-gray-900">
                        Platform Management
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage the main areas of the KrishiHaat platform.
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {managementActions.map((action) => {
                        const Icon = action.icon;

                        return (
                            <Link
                                key={action.title}
                                href={action.href}
                                className="group rounded-xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
                            >
                                <div className="mb-5 flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                    <Icon size={24} />
                                </div>
                                <h3 className="font-semibold text-gray-900">
                                    {action.title}
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-gray-500">
                                    {action.description}
                                </p>
                                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
                                    Manage
                                    <ArrowRight
                                        size={16}
                                        className="transition group-hover:translate-x-1"
                                    />
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </section>

            <section className="grid gap-5 md:grid-cols-2">
                <div className="rounded-xl border border-gray-200 bg-white p-6">
                    <div className="mb-4 flex size-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                        <ChartNoAxesCombined size={23} />
                    </div>
                    <h3 className="font-semibold text-gray-900">
                        Monitor Platform Activity
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-gray-500">
                        Review batch availability, user activity, and transaction records
                        to keep platform operations running smoothly.
                    </p>
                    <Link
                        href="/dashboard/admin/all-batches"
                        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                        View Platform Data <ArrowRight size={16} />
                    </Link>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-6">
                    <div className="mb-4 flex size-11 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                        <ClipboardList size={23} />
                    </div>
                    <h3 className="font-semibold text-gray-900">
                        Review Transactions
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-gray-500">
                        Monitor payment records, transaction statuses, and successful
                        payments processed through Stripe.
                    </p>
                    <Link
                        href="/dashboard/admin/transactions"
                        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                        View Transactions <ArrowRight size={16} />
                    </Link>
                </div>
            </section>
        </main>
    );
}