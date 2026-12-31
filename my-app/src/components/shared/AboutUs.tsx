
import Link from "next/link";
import {
    ArrowRight,
    Sprout,
    Users,
    ShoppingBasket,
    ShieldCheck,
    Leaf,
} from "lucide-react";

const AboutUs = () => {
    return (
        <section
            id="about-us"
            className="scroll-mt-24 overflow-hidden bg-[#FAF9F6] py-20 md:py-28"
        >
            <div className="mx-auto max-w-7xl px-6 lg:px-8">

                {/* Section Heading */}
                <div className="mb-16 text-center">
                    <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-xs font-bold uppercase tracking-widest text-green-800">
                        <Sprout size={15} />
                        Get to Know Us
                    </span>

                    <h2 className="mt-5 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl lg:text-5xl">
                        Growing Connections,
                        <span className="block text-green-700">
                            Delivering Freshness.
                        </span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-stone-600 sm:text-base">
                        We believe the journey from farm to home
                        should be simple, transparent, and beneficial
                        for everyone involved.
                    </p>
                </div>

                {/* Main Content */}
                <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">

                    {/* Visual Content */}
                    <div className="relative">
                        <div className="relative overflow-hidden rounded-3xl bg-[#E6F3E9] p-8 sm:p-12">
                            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-green-200/50" />
                            <div className="absolute -bottom-20 -left-12 h-48 w-48 rounded-full bg-green-300/30" />

                            <div className="relative z-10">
                                <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-700 text-white shadow-lg">
                                    <Sprout size={34} />
                                </div>

                                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-800">
                                    Our Purpose
                                </p>

                                <h3 className="mt-5 max-w-md text-3xl font-bold leading-tight text-stone-900 sm:text-4xl">
                                    Bringing the
                                    <span className="text-green-700">
                                        {" "}Farm Closer
                                    </span>
                                    {" "}to Your Home.
                                </h3>

                                <p className="mt-6 max-w-md text-sm leading-7 text-stone-600">
                                    KrishiHaat creates a digital space
                                    where agricultural operators can
                                    showcase their harvest batches and
                                    buyers can discover and pre-order
                                    fresh produce directly.
                                </p>

                                <div className="mt-10 flex items-center gap-3 border-t border-green-200 pt-6">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-green-700">
                                        <Leaf size={22} />
                                    </div>

                                    <div>
                                        <p className="font-bold text-stone-800">
                                            Farm to Home
                                        </p>
                                        <p className="text-xs text-stone-500">
                                            A simpler agricultural marketplace
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Text Content */}
                    <div>
                        <span className="text-sm font-bold uppercase tracking-widest text-green-700">
                            Who We Are
                        </span>

                        <h3 className="mt-4 text-3xl font-bold leading-tight text-stone-900 sm:text-4xl">
                            A Better Way to
                            Connect Farmers
                            and Buyers.
                        </h3>

                        <p className="mt-6 text-sm leading-8 text-stone-600">
                            KrishiHaat is a farm-to-home marketplace
                            designed to bridge the gap between
                            agricultural operators and customers.
                            Our platform makes it easier to discover
                            available harvests, explore batch details,
                            and place pre-orders through a convenient
                            digital experience.
                        </p>

                        <p className="mt-4 text-sm leading-8 text-stone-600">
                            We aim to support a more connected
                            agricultural community by giving operators
                            a platform to showcase their harvests
                            while helping buyers make informed
                            purchasing decisions.
                        </p>

                        {/* Values */}
                        <div className="mt-8 space-y-5">

                            <div className="flex items-start gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
                                    <Users size={22} />
                                </div>

                                <div>
                                    <h4 className="font-bold text-stone-900">
                                        Empowering Farmers
                                    </h4>
                                    <p className="mt-1 text-sm leading-6 text-stone-500">
                                        Helping agricultural operators
                                        showcase their harvests digitally.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
                                    <ShieldCheck size={22} />
                                </div>

                                <div>
                                    <h4 className="font-bold text-stone-900">
                                        Verified Operators
                                    </h4>
                                    <p className="mt-1 text-sm leading-6 text-stone-500">
                                        Supporting trust through operator
                                        verification on the platform.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
                                    <ShoppingBasket size={22} />
                                </div>

                                <div>
                                    <h4 className="font-bold text-stone-900">
                                        Convenient Pre-Ordering
                                    </h4>
                                    <p className="mt-1 text-sm leading-6 text-stone-500">
                                        Making harvest discovery and
                                        ordering easier for buyers.
                                    </p>
                                </div>
                            </div>

                        </div>

                        {/* CTA */}
                        <Link
                            href="/batches"
                            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-green-700 px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-green-800 hover:shadow-lg"
                        >
                            Explore Our Harvests
                            <ArrowRight size={18} />
                        </Link>
                    </div>
                </div>

                {/* Bottom Message */}
                <div className="mt-20 rounded-2xl bg-[#14291F] px-6 py-10 text-center sm:px-12">
                    <p className="text-xl font-semibold leading-relaxed text-white sm:text-2xl">
                        Connecting the hands that grow
                        <span className="text-green-400">
                            {" "}with the homes that need.
                        </span>
                    </p>

                    <p className="mt-3 text-sm text-stone-400">
                        Together, let&apos build a more connected
                        agricultural marketplace.
                    </p>
                </div>

            </div>
        </section>
    );
};

export default AboutUs;
