import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL;
const INTERNAL_API_SECRET = process.env.INTERNAL_API_SECRET;

export async function POST(request: NextRequest) {
    try {
        const session = await auth.api.getSession({ headers: await headers() });

        if (!session) {
            return NextResponse.json(
                { success: false, message: "Please log in first." },
                { status: 401 }
            );
        }

        if (session.user.role !== "operator" || session.user.isVerified !== true) {
            return NextResponse.json(
                { success: false, message: "Only verified operators can generate batch descriptions." },
                { status: 403 }
            );
        }

        if (!BACKEND_URL || !INTERNAL_API_SECRET) {
            return NextResponse.json(
                { success: false, message: "AI service is not configured." },
                { status: 500 }
            );
        }

        const body = await request.json();
        const response = await fetch(`${BACKEND_URL}/api/v1/ai/description`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-internal-api-secret": INTERNAL_API_SECRET,
                "x-operator-id": session.user.id,
                "x-operator-name": session.user.name,
                "x-operator-email": session.user.email,
                "x-operator-farm-name": session.user.farmName || "",
            },
            body: JSON.stringify(body),
            cache: "no-store",
        });

        const result = await response.json();
        return NextResponse.json(result, { status: response.status });
    } catch (error) {
        console.error("Generate batch description API error:", error);
        return NextResponse.json(
            { success: false, message: "Could not generate a description right now. Please try again." },
            { status: 500 }
        );
    }
}

