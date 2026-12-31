
import Link from "next/link";
import { ArrowLeft, Home, Sprout } from "lucide-react";
import GoBackButton from "@/components/shared/GoBackButton";

export default function NotFound() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-5 py-12">
            <div className="w-full max-w-xl text-center">

                <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
                    <Sprout className="h-12 w-12 text-green-700" />
                </div>

                <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-green-700">
                    KrishiHaat
                </p>

                <h1 className="text-8xl font-extrabold tracking-tight text-stone-900 sm:text-9xl">
                    404
                </h1>

                <h2 className="mt-5 text-2xl font-bold text-stone-800">
                    Oops! This field is empty.
                </h2>

                <p className="mx-auto mt-4 max-w-md leading-7 text-stone-500">
                    Looks like the page you are searching for
                    has gone missing. Let&apos get you back to
                    fresh harvests and local farmers.
                </p>

                <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
                    <Link
                        href="/"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800"
                    >
                        <Home className="h-4 w-4" />
                        Back to Home
                    </Link>

                   <GoBackButton/>
                </div>

                <p className="mt-12 text-xs text-stone-400">
                    Fresh from the farm, straight to your home. 🌱
                </p>
            </div>
        </main>
    );
}
