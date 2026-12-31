"use client";

import { ArrowLeft } from "lucide-react";

export default function GoBackButton() {
    return (
        <button
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-6 py-3 font-semibold text-stone-700 transition hover:bg-stone-100"
        >
            <ArrowLeft size={16} />
            Go Back
        </button>
    );
}