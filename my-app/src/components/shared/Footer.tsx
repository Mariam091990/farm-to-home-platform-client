
import Link from "next/link";
import {
    ArrowRight,
   
    
    MapPin,
    Sprout,
} from "lucide-react";
import CurrentYear from "./CurrentYear";
import {
    FaFacebookF,
    FaInstagram,
    FaLinkedinIn,
} from "react-icons/fa";

const Footer = () => {
    return (
        <footer className="bg-[#14291F] text-stone-300">
            <div className="mx-auto max-w-7xl px-6 pt-16 pb-8 lg:px-8">

                {/* Main Footer */}
                <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">

                    {/* Brand */}
                    <div className="space-y-5">
                        <Link href="/" className="inline-flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-600 text-white">
                                <Sprout size={25} />
                            </div>

                            <span className="text-2xl font-bold tracking-tight text-white">
                                Krishi<span className="text-green-400">Haat</span>
                            </span>
                        </Link>

                        <p className="max-w-xs text-sm leading-7 text-stone-400">
                            Bringing farmers and families closer.
                            Discover fresh harvests, support local
                            farmers, and enjoy a better farm-to-home
                            experience.
                        </p>

                        <div className="flex items-center gap-3">
                            <a
                                href="#"
                                aria-label="Facebook"
                                className="rounded-full border border-white/10 p-2.5 transition hover:border-green-400 hover:bg-green-600 hover:text-white"
                            >
                                <FaFacebookF  size={17} />
                            </a>

                            <a
                                href="#"
                                aria-label="Instagram"
                                className="rounded-full border border-white/10 p-2.5 transition hover:border-green-400 hover:bg-green-600 hover:text-white"
                            >
                                <FaInstagram  size={17} />
                            </a>

                            <a
                                href="#"
                                aria-label="LinkedIn"
                                className="rounded-full border border-white/10 p-2.5 transition hover:border-green-400 hover:bg-green-600 hover:text-white"
                            >
                                <FaLinkedinIn  size={17} />
                            </a>
                        </div>
                    </div>

                    {/* Explore */}
                    <div>
                        <h3 className="mb-6 font-semibold text-white">
                            Explore
                        </h3>

                        <ul className="space-y-4 text-sm">
                            <li>
                                <Link href="/" className="transition hover:text-green-400">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link href="/batches" className="transition hover:text-green-400">
                                    Browse Batches
                                </Link>
                            </li>
                            <li>
                                <Link href="/signIn" className="transition hover:text-green-400">
                                    Become a Buyer
                                </Link>
                            </li>
                            <li>
                                <Link href="/signUp" className="transition hover:text-green-400">
                                    Join as a Farmer
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="mb-6 font-semibold text-white">
                            Quick Links
                        </h3>

                        <ul className="space-y-4 text-sm">
                            <li>
                                <Link href="/dashboard/profile" className="transition hover:text-green-400">
                                    My Profile
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard/user" className="transition hover:text-green-400">
                                    My Dashboard
                                </Link>
                            </li>
                            <li>
                                <Link href="/signIn" className="transition hover:text-green-400">
                                    Sign In
                                </Link>
                            </li>
                            <li>
                                <Link href="/signUp" className="transition hover:text-green-400">
                                    Create Account
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="mb-6 font-semibold text-white">
                            Get in Touch
                        </h3>

                        <p className="mb-5 text-sm leading-7 text-stone-400">
                            Have questions about our marketplace?
                            We would love to hear from you.
                        </p>

                        <Link
                            href="/#contact"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-green-400 transition hover:text-green-300"
                        >
                            Contact Us
                            <ArrowRight size={16} />
                        </Link>

                        <div className="mt-6 flex items-center gap-2 text-sm text-stone-400">
                            <MapPin size={17} className="shrink-0 text-green-400" />
                            Bangladesh
                        </div>
                    </div>
                </div>

                {/* Newsletter / CTA */}
                <div className="my-12 rounded-2xl border border-white/10 bg-white/5 p-6 sm:flex sm:items-center sm:justify-between sm:p-8">
                    <div className="mb-5 sm:mb-0">
                        <h3 className="text-lg font-semibold text-white">
                            Fresh harvests, closer to home.
                        </h3>
                        <p className="mt-2 text-sm text-stone-400">
                            Explore local farmers and their latest harvests.
                        </p>
                    </div>

                    <Link
                        href="/batches"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-500"
                    >
                        Explore Batches
                        <ArrowRight size={16} />
                    </Link>
                </div>

                {/* Bottom Footer */}
                <div className="flex flex-col gap-4 border-t border-white/10 pt-7 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                         © <CurrentYear /> KrishiHaat. All rights reserved.
                    </p>

                    <p>
                        Made with care for farmers and families.
                        <span className="ml-1 text-green-400">🌱</span>
                    </p>
                </div>

            </div>
        </footer>
    );
};

export default Footer;
