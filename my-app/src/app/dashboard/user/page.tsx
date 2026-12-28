import Link from "next/link";
import {
    ArrowRight,
    ShoppingBag,
    CreditCard,
    UserRound,
    Sprout,
    PackageSearch,
} from "lucide-react";

const quickActions = [
    {
        title: "Explore Harvests",
        description: "Discover fresh harvest batches directly from farmers and operators.",
        href: "/AllCrops",
        icon: Sprout,
    },
    {
        title: "My Orders",
        description: "Track your pre-orders and check their current delivery status.",
        href: "/dashboard/user/my-orders",
        icon: ShoppingBag,
    },
    {
        title: "Payment History",
        description: "Review your transactions and payment records.",
        href: "/dashboard/user/payments",
        icon: CreditCard,
    },
    {
        title: "My Profile",
        description: "View and manage your personal and delivery information.",
        href: "/dashboard/user/profile",
        icon: UserRound,
    },
];

export default function UserDashboardPage() {
    return (
        <main className="space-y-8">
            <section className="rounded-2xl bg-emerald-700 px-6 py-10 text-white md:px-10">
                <p className="mb-3 text-sm font-medium text-emerald-100">
                    BUYER DASHBOARD
                </p>
                <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                    Welcome to Your Dashboard!
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-emerald-50 md:text-base">
                    Find fresh harvests, place pre-orders, and stay updated on your
                    purchases — all in one place.
                </p>
                <Link
                    href="/AllCrops"
                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
                >
                    Explore Harvests <ArrowRight size={18} />
                </Link>
            </section>

            <section>
                <div className="mb-5">
                    <h2 className="text-xl font-bold text-gray-900">Quick Actions</h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Everything you need to manage your buying activities.
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {quickActions.map((action) => {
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
                                    View Details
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

            <section className="rounded-xl border border-gray-200 bg-white p-6">
                <div className="flex items-start gap-4">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                        <PackageSearch size={24} />
                    </div>
                    <div>
                        <h2 className="font-semibold text-gray-900">
                            Start Your Fresh Harvest Journey
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-gray-500">
                            Browse available harvest batches, compare prices, and reserve
                            fresh produce before it reaches the market.
                        </p>
                        <Link
                            href="/AllCrops"
                            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                        >
                            Browse Available Batches <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}