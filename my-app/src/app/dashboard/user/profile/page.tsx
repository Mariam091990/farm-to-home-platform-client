
export const instant = false;
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import {
    UserRound,
    Mail,
    ShieldCheck,
    MapPin,
    ShoppingBag,
} from "lucide-react";



export default async function UserProfilePage() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) return null;

    const user = session.user;

    const details = [
        { label: "Full Name", value: user.name || "Not provided", icon: UserRound },
        { label: "Email Address", value: user.email || "Not provided", icon: Mail },
        { label: "Account Role", value: "Buyer", icon: ShieldCheck },
        { label: "Delivery Address", value: "Not provided", icon: MapPin },
    ];

    return (
        <main className="mx-auto max-w-5xl space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
                <p className="mt-1 text-sm text-gray-500">
                    View your personal information and account details.
                </p>
            </div>

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                <div className="bg-emerald-700 px-8 py-10 text-white">
                    <div className="flex flex-col items-center gap-4 sm:flex-row">
                        <div className="flex size-20 items-center justify-center rounded-full bg-white text-emerald-700">
                            <UserRound size={38} />
                        </div>
                        <div className="text-center sm:text-left">
                            <h2 className="text-2xl font-bold">{user.name || "Buyer"}</h2>
                            <p className="mt-1 text-sm text-emerald-100">{user.email}</p>
                            <span className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                                Buyer Account
                            </span>
                        </div>
                    </div>
                </div>

                <div className="p-6 md:p-8">
                    <h3 className="mb-6 text-lg font-semibold text-gray-900">
                        Personal Information
                    </h3>

                    <div className="grid gap-6 sm:grid-cols-2">
                        {details.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div key={item.label} className="flex gap-3">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                        <Icon size={20} />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">{item.label}</p>
                                        <p className="mt-1 font-medium text-gray-900">{item.value}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-8 rounded-xl bg-gray-50 p-5">
                        <div className="flex items-center gap-3">
                            <ShoppingBag className="text-emerald-700" size={22} />
                            <h3 className="font-semibold text-gray-900">Buyer Account</h3>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-gray-500">
                            Use your account to explore harvest batches, place pre-orders,
                            and monitor your purchases.
                        </p>
                    </div>
                </div>
            </section>
        </main>
    );
}